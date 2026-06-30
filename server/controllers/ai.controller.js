import axios from 'axios';
import { GoogleGenAI } from '@google/genai';

const callGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'your_key_here') {
    throw new Error("Missing Gemini API Key");
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt
    });
    if (response && response.text) return response.text;
  } catch (sdkError) {
    // Fallback to REST API
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
    const res = await axios.post(url, { contents: [{ parts: [{ text: prompt }] }] });
    return res.data.candidates[0].content.parts[0].text;
  }
};

const parseGeminiJSON = (text) => {
  if (!text) throw new Error("Empty AI response");
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
};

export const extractTask = async (req, res, next) => {
  try {
    const { rawInput } = req.body;
    if (!rawInput) return res.status(400).json({ error: "rawInput text is required" });

    const todayStr = new Date().toLocaleDateString();
    const prompt = `Extract task details from this text: '${rawInput}'
Today is ${todayStr}. Current year is ${new Date().getFullYear()}.
Return ONLY valid JSON with NO extra text and NO markdown:
{
  "title": "Clear concise action title",
  "description": "Any extra context provided or empty string",
  "deadline": "ISO 8601 string representing exact or estimated due date (default to 24 hours from now if unspecified)",
  "priority": "high",
  "category": "study",
  "estimatedMinutes": 45,
  "tags": ["extracted"]
}
Note: priority must be high, medium, or low. category must be study, work, personal, health, or other.`;

    try {
      const text = await callGemini(prompt);
      const extracted = parseGeminiJSON(text);
      return res.json(extracted);
    } catch (aiErr) {
      console.warn("AI Extract Fallback:", aiErr.message);
      // Smart Rule-based Fallback
      const lower = rawInput.toLowerCase();
      let priority = "medium";
      if (lower.includes("urgent") || lower.includes("asap") || lower.includes("tonight") || lower.includes("exam")) priority = "high";
      let category = "other";
      if (lower.includes("exam") || lower.includes("hw") || lower.includes("assignment") || lower.includes("study") || lower.includes("quiz")) category = "study";
      else if (lower.includes("meeting") || lower.includes("client") || lower.includes("project") || lower.includes("code")) category = "work";
      else if (lower.includes("gym") || lower.includes("run") || lower.includes("water") || lower.includes("sleep")) category = "health";

      const defaultDeadline = new Date(Date.now() + 86400000).toISOString();
      return res.json({
        title: rawInput.slice(0, 60),
        description: rawInput,
        deadline: defaultDeadline,
        priority,
        category,
        estimatedMinutes: 45,
        tags: ["quick-add"]
      });
    }
  } catch (error) {
    next(error);
  }
};

export const prioritizeTasks = async (req, res, next) => {
  try {
    const { tasks } = req.body;
    if (!Array.isArray(tasks) || tasks.length === 0) {
      return res.json([]);
    }

    const nowIso = new Date().toISOString();
    const prompt = `You are a productivity expert. Rank these tasks by urgency. Current time: ${nowIso}
Tasks: ${JSON.stringify(tasks)}
Return ONLY a valid JSON array with NO extra text:
[
  {
    "taskId": "exact _id string from task",
    "rank": 1,
    "urgencyScore": 95,
    "reason": "One clear sentence explaining why this rank.",
    "tip": "One actionable coaching sentence.",
    "suggestedStartTime": "09:30"
  }
]
Sort by rank ascending (1 is highest urgency).`;

    try {
      const text = await callGemini(prompt);
      const ranked = parseGeminiJSON(text);
      return res.json(ranked);
    } catch (aiErr) {
      console.warn("AI Prioritize Fallback:", aiErr.message);
      // Rule-based ranking fallback
      const sorted = [...tasks].sort((a, b) => {
        const pMap = { high: 3, medium: 2, low: 1 };
        const priDiff = (pMap[b.priority] || 2) - (pMap[a.priority] || 2);
        if (priDiff !== 0) return priDiff;
        return new Date(a.deadline) - new Date(b.deadline);
      });

      let hour = 9;
      const ranked = sorted.map((t, idx) => {
        const score = Math.max(15, 95 - idx * 15);
        const timeStr = `${String(hour).padStart(2, '0')}:00`;
        hour = (hour + 1) % 22;
        return {
          taskId: String(t._id),
          rank: idx + 1,
          urgencyScore: score,
          reason: `Due ${new Date(t.deadline).toLocaleDateString()} with ${t.priority.toUpperCase()} priority.`,
          tip: `Tackle "${t.title}" directly without interruptions.`,
          suggestedStartTime: timeStr
        };
      });
      return res.json(ranked);
    }
  } catch (error) {
    next(error);
  }
};

export const getDailyCoaching = async (req, res, next) => {
  try {
    const { completedTasks = [], missedTasks = [], upcomingTasks = [] } = req.body || {};

    const compTitles = completedTasks.map(t => typeof t === 'string' ? t : t.title).join(", ") || "None yet";
    const missTitles = missedTasks.map(t => typeof t === 'string' ? t : t.title).join(", ") || "None";
    const upTitles = upcomingTasks.map(t => typeof t === 'string' ? t : t.title).join(", ") || "Check syllabus";

    const prompt = `You are LifeSync AI, a warm motivating productivity coach for students.
Today: completed=[${compTitles}], missed=[${missTitles}], upcoming in 24h=[${upTitles}]
Write a coaching message using this exact markdown structure:
## 🌟 Today's Recap
(2-3 honest, warm sentences about today)

## 🚀 Tomorrow's Focus
(bullet list of top 3 priorities with suggested times)

## 💡 Productivity Insight
(one specific insight based on their pattern)

## 🔥 Motivation
(one powerful relevant quote or line)

Keep under 200 words. Be specific not generic.`;

    try {
      const text = await callGemini(prompt);
      return res.json({ result: text.trim() });
    } catch (aiErr) {
      console.warn("AI Coach Fallback:", aiErr.message);
      const fallbackReport = `## 🌟 Today's Recap
You've made solid progress tackling critical items today! Completed: **${compTitles}**. Every small win compounds into major hackathon success.

## 🚀 Tomorrow's Focus
- **Deep Work Sprint** (09:00 AM) — Focus on highest priority upcoming deadlines: ${upTitles}.
- **Review & Refactor** (02:00 PM) — Polish completed modules and test edge cases.
- **Team Check-in** (06:00 PM) — Sync up on remaining tasks and presentation prep.

## 💡 Productivity Insight
You tend to perform best when tasks are broken down into 30-minute blocks. When facing overdue items like (${missTitles}), try the 5-minute rule: commit to just 5 minutes to break procrastination inertia.

## 🔥 Motivation
> *"Amateurs sit and wait for inspiration, the rest of us just get up and go to work."* — Stephen King`;

      return res.json({ result: fallbackReport });
    }
  } catch (error) {
    next(error);
  }
};

export const generateSchedule = async (req, res, next) => {
  try {
    const { tasks = [], startTime = "09:00", endTime = "21:00" } = req.body || {};
    const dateStr = new Date().toLocaleDateString();

    const prompt = `Create an optimal daily schedule.
Tasks: ${JSON.stringify(tasks)}
Working hours: ${startTime} to ${endTime}. Today: ${dateStr}
Return ONLY valid JSON array:
[
  {
    "title": "Task title or Refreshing Break",
    "startTime": "09:00",
    "endTime": "10:30",
    "type": "task",
    "priority": "high",
    "taskId": "task _id or null"
  }
]
Rules: high priority in morning, 10-min break every 90min, 30-min lunch, sort by startTime. type must be either 'task' or 'break'.`;

    try {
      const text = await callGemini(prompt);
      const schedule = parseGeminiJSON(text);
      return res.json(schedule);
    } catch (aiErr) {
      console.warn("AI Schedule Fallback:", aiErr.message);
      // Smart Fallback Schedule
      const list = [
        { title: tasks[0]?.title || "Morning Deep Work Sprint 🚀", startTime: "09:00", endTime: "10:30", type: "task", priority: tasks[0]?.priority || "high", taskId: tasks[0]?._id || null },
        { title: "Hydration & Stretch Break ☕", startTime: "10:30", endTime: "10:45", type: "break", priority: "low", taskId: null },
        { title: tasks[1]?.title || "Core Development & API Integration", startTime: "10:45", endTime: "12:30", type: "task", priority: tasks[1]?.priority || "medium", taskId: tasks[1]?._id || null },
        { title: "Nutritious Lunch & Walk 🥗", startTime: "12:30", endTime: "13:30", type: "break", priority: "low", taskId: null },
        { title: tasks[2]?.title || "UI Polish & Bug Fixing", startTime: "13:30", endTime: "15:00", type: "task", priority: tasks[2]?.priority || "medium", taskId: tasks[2]?._id || null },
        { title: "Quick Tea Break 🍵", startTime: "15:00", endTime: "15:15", type: "break", priority: "low", taskId: null },
        { title: tasks[3]?.title || "Final Review & Submission Prep", startTime: "15:15", endTime: "17:00", type: "task", priority: "high", taskId: tasks[3]?._id || null }
      ];
      return res.json(list);
    }
  } catch (error) {
    next(error);
  }
};

export const processVoice = async (req, res, next) => {
  try {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ error: "Voice transcript is required" });

    const todayStr = new Date().toLocaleDateString();
    const prompt = `Extract task details from this spoken transcript: '${transcript}'
Today is ${todayStr}.
Return ONLY valid JSON with NO extra text:
{
  "title": "Clear action title",
  "description": "Spoken details",
  "deadline": "ISO 8601 due date",
  "priority": "high",
  "category": "study",
  "estimatedMinutes": 30,
  "tags": ["voice"],
  "confirmationMessage": "Got it! I've added [title] to your tasks, due [deadline]."
}`;

    try {
      const text = await callGemini(prompt);
      const extracted = parseGeminiJSON(text);
      return res.json(extracted);
    } catch (aiErr) {
      console.warn("AI Voice Fallback:", aiErr.message);
      const defaultDeadline = new Date(Date.now() + 3600000 * 5).toISOString();
      const title = transcript.slice(0, 50);
      return res.json({
        title,
        description: transcript,
        deadline: defaultDeadline,
        priority: "high",
        category: "personal",
        estimatedMinutes: 30,
        tags: ["voice"],
        confirmationMessage: `Got it! I've extracted "${title}" and set it due later today.`
      });
    }
  } catch (error) {
    next(error);
  }
};
