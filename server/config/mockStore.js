import mongoose from 'mongoose';

export const mockStore = {
  tasks: [
    {
      _id: "667f1a1b2c3d4e5f6a7b8c01",
      title: "Submit Hackathon Final Project 🚀",
      description: "Upload code to GitHub repository, ensure clean structure, and record a 2-minute demo video.",
      deadline: new Date(Date.now() + 3600000 * 8).toISOString(),
      priority: "high",
      category: "study",
      estimatedMinutes: 120,
      completed: false,
      completedAt: null,
      aiSuggestion: "Break this into 3 smaller chunks: record video first, polish README, and verify live deployment links.",
      tags: ["hackathon", "urgent", "demo"],
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      _id: "667f1a1b2c3d4e5f6a7b8c02",
      title: "Prepare pitch presentation slides",
      description: "Highlight AI architecture, Gemini 2.0 Flash prompt engineering, and full-stack Mongoose models.",
      deadline: new Date(Date.now() + 3600000 * 18).toISOString(),
      priority: "medium",
      category: "work",
      estimatedMinutes: 45,
      completed: false,
      completedAt: null,
      aiSuggestion: "Focus on 3 key slides: Problem statement, Live AI Demo walkthrough, and Technical Architecture.",
      tags: ["slides", "pitch", "hackathon"],
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      _id: "667f1a1b2c3d4e5f6a7b8c03",
      title: "Morning run & hydration 💧",
      description: "Quick 3km energizing run before hackathon judging rounds begin.",
      deadline: new Date(Date.now() - 3600000 * 3).toISOString(),
      priority: "low",
      category: "health",
      estimatedMinutes: 30,
      completed: true,
      completedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      aiSuggestion: "Keep your running shoes by the door to remove morning friction.",
      tags: ["fitness", "health"],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      _id: "667f1a1b2c3d4e5f6a7b8c04",
      title: "Review algorithm complexity notes",
      description: "Go over dynamic programming and graph traversal cheatsheets.",
      deadline: new Date(Date.now() - 3600000 * 12).toISOString(),
      priority: "high",
      category: "study",
      estimatedMinutes: 60,
      completed: false,
      completedAt: null,
      aiSuggestion: "Do 2 practice problems on LeetCode instead of passively reading notes.",
      tags: ["exam", "algorithms"],
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  habits: [
    {
      _id: "habit_101",
      name: "Deep Work Focus Session 🎯",
      description: "At least 90 minutes of uninterrupted coding flow state.",
      frequency: "daily",
      color: "#7c6ff7",
      icon: "🎯",
      streak: 6,
      lastCheckedIn: new Date(Date.now() - 86400000).toISOString(),
      checkIns: [
        { date: new Date(Date.now() - 86400000 * 3).toISOString(), note: "Setup backend Mongoose schemas" },
        { date: new Date(Date.now() - 86400000 * 2).toISOString(), note: "Built React UI layout" },
        { date: new Date(Date.now() - 86400000).toISOString(), note: "Integrated Gemini REST API" }
      ],
      createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      _id: "habit_102",
      name: "Read 10 pages of AI research 📚",
      description: "Stay updated with LLM agentic reasoning and tool calling.",
      frequency: "daily",
      color: "#22d3a5",
      icon: "📚",
      streak: 14,
      lastCheckedIn: new Date().toISOString(),
      checkIns: [
        { date: new Date().toISOString(), note: "Read Gemini 2.0 Flash architecture paper" }
      ],
      createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: "habit_103",
      name: "Drink 3 Liters of Water 💧",
      description: "Stay hydrated during long programming sprints.",
      frequency: "daily",
      color: "#38bdf8",
      icon: "💧",
      streak: 3,
      lastCheckedIn: new Date(Date.now() - 86400000 * 2).toISOString(),
      checkIns: [],
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ]
};

export const isDBConnected = () => mongoose.connection && mongoose.connection.readyState === 1;
