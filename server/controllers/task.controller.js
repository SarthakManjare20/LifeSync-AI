import Task from '../models/task.model.js';
import { mockStore, isDBConnected } from '../config/mockStore.js';
import axios from 'axios';
import { GoogleGenAI } from '@google/genai';

const getQuickAITip = async (task) => {
  const prompt = `You are a productivity coach. Give one specific, actionable tip in one sentence (max 15 words) to help complete this task: "${task.title}" due ${task.deadline}, estimated ${task.estimatedMinutes} minutes, priority ${task.priority}.`;
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey !== 'your_key_here') {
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
      if (response && response.text) return response.text.trim();
    } catch (err) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
        const res = await axios.post(url, { contents: [{ parts: [{ text: prompt }] }] });
        if (res.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          return res.data.candidates[0].content.parts[0].text.trim();
        }
      } catch (e) {
        console.error("Gemini Tip Error:", e.message);
      }
    }
  }
  
  // Fallback tip
  const tips = [
    `Break "${task.title}" into 15-minute micro-steps to overcome initial procrastination.`,
    `Set a 25-minute Pomodoro timer specifically dedicated to ${task.title}.`,
    `Eliminate all browser tabs and phone notifications before starting ${task.title}.`,
    `Start with the hardest part of ${task.title} first while your energy is peak.`
  ];
  return tips[Math.floor(Math.random() * tips.length)];
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, deadline, priority, category, estimatedMinutes, tags } = req.body;
    if (!title || !deadline) {
      return res.status(400).json({ error: "Title and deadline are required" });
    }

    const newTaskData = {
      title,
      description: description || "",
      deadline: new Date(deadline),
      priority: priority || "medium",
      category: category || "other",
      estimatedMinutes: Number(estimatedMinutes) || 30,
      completed: false,
      completedAt: null,
      tags: Array.isArray(tags) ? tags : [],
      aiSuggestion: "Analyzing task..."
    };

    let savedTask;
    if (isDBConnected()) {
      savedTask = await Task.create(newTaskData);
    } else {
      savedTask = {
        _id: `mock_task_${Date.now()}`,
        ...newTaskData,
        deadline: newTaskData.deadline.toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockStore.tasks.push(savedTask);
    }

    // Async AI Tip generation
    const tip = await getQuickAITip(savedTask);
    savedTask.aiSuggestion = tip;

    if (isDBConnected()) {
      await Task.findByIdAndUpdate(savedTask._id, { aiSuggestion: tip });
    } else {
      const idx = mockStore.tasks.findIndex(t => String(t._id) === String(savedTask._id));
      if (idx !== -1) mockStore.tasks[idx].aiSuggestion = tip;
    }

    res.status(201).json(savedTask);
  } catch (error) {
    next(error);
  }
};

export const getAllTasks = async (req, res, next) => {
  try {
    let tasks;
    if (isDBConnected()) {
      tasks = await Task.find().sort({ deadline: 1 }).lean();
    } else {
      tasks = [...mockStore.tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    }

    const now = new Date();
    const formattedTasks = tasks.map(t => {
      const deadlineDate = new Date(t.deadline);
      const isOverdue = deadlineDate < now && !t.completed;
      return {
        ...t,
        isOverdue
      };
    });

    res.json(formattedTasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskStats = async (req, res, next) => {
  try {
    let tasks;
    if (isDBConnected()) {
      tasks = await Task.find().lean();
    } else {
      tasks = mockStore.tasks;
    }

    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const overdue = tasks.filter(t => new Date(t.deadline) < now && !t.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const tasksByCategory = {};
    const tasksByPriority = {};

    tasks.forEach(t => {
      const cat = t.category || "other";
      const pri = t.priority || "medium";
      tasksByCategory[cat] = (tasksByCategory[cat] || 0) + 1;
      tasksByPriority[pri] = (tasksByPriority[pri] || 0) + 1;
    });

    res.json({
      total,
      completed,
      overdue,
      completionRate,
      tasksByCategory,
      tasksByPriority
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (isDBConnected()) {
      const updated = await Task.findByIdAndUpdate(id, updateData, { new: true });
      if (!updated) return res.status(404).json({ error: "Task not found" });
      return res.json(updated);
    } else {
      const idx = mockStore.tasks.findIndex(t => String(t._id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Task not found" });
      mockStore.tasks[idx] = { ...mockStore.tasks[idx], ...updateData, updatedAt: new Date().toISOString() };
      return res.json(mockStore.tasks[idx]);
    }
  } catch (error) {
    next(error);
  }
};

export const toggleComplete = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDBConnected()) {
      const task = await Task.findById(id);
      if (!task) return res.status(404).json({ error: "Task not found" });
      task.completed = !task.completed;
      task.completedAt = task.completed ? new Date() : null;
      await task.save();
      return res.json(task);
    } else {
      const idx = mockStore.tasks.findIndex(t => String(t._id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Task not found" });
      const current = mockStore.tasks[idx];
      const newCompleted = !current.completed;
      mockStore.tasks[idx] = {
        ...current,
        completed: newCompleted,
        completedAt: newCompleted ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString()
      };
      return res.json(mockStore.tasks[idx]);
    }
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDBConnected()) {
      const deleted = await Task.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Task not found" });
    } else {
      const idx = mockStore.tasks.findIndex(t => String(t._id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Task not found" });
      mockStore.tasks.splice(idx, 1);
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
};
