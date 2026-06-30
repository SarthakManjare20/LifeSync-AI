import Habit from '../models/habit.model.js';
import { mockStore, isDBConnected } from '../config/mockStore.js';

const isSameDay = (d1, d2) => {
  if (!d1 || !d2) return false;
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

const isYesterday = (d1) => {
  if (!d1) return false;
  const date1 = new Date(d1);
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  return (
    date1.getFullYear() === yest.getFullYear() &&
    date1.getMonth() === yest.getMonth() &&
    date1.getDate() === yest.getDate()
  );
};

export const createHabit = async (req, res, next) => {
  try {
    const { name, description, frequency, color, icon } = req.body;
    if (!name) return res.status(400).json({ error: "Habit name is required" });

    const newHabitData = {
      name,
      description: description || "",
      frequency: frequency || "daily",
      color: color || "#7c6ff7",
      icon: icon || "⭐",
      streak: 0,
      lastCheckedIn: null,
      checkIns: []
    };

    if (isDBConnected()) {
      const saved = await Habit.create(newHabitData);
      return res.status(201).json(saved);
    } else {
      const mockHabit = {
        _id: `mock_habit_${Date.now()}`,
        ...newHabitData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockStore.habits.unshift(mockHabit);
      return res.status(201).json(mockHabit);
    }
  } catch (error) {
    next(error);
  }
};

export const getAllHabits = async (req, res, next) => {
  try {
    if (isDBConnected()) {
      const habits = await Habit.find().sort({ createdAt: -1 }).lean();
      return res.json(habits);
    } else {
      const habits = [...mockStore.habits].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(habits);
    }
  } catch (error) {
    next(error);
  }
};

export const checkInHabit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { note } = req.body || {};
    const now = new Date();

    if (isDBConnected()) {
      const habit = await Habit.findById(id);
      if (!habit) return res.status(404).json({ error: "Habit not found" });

      if (isSameDay(habit.lastCheckedIn, now)) {
        return res.status(400).json({ error: "Already checked in today" });
      }

      if (isYesterday(habit.lastCheckedIn)) {
        habit.streak += 1;
      } else {
        habit.streak = 1;
      }

      habit.lastCheckedIn = now;
      habit.checkIns.push({ date: now, note: note || "" });
      await habit.save();
      return res.json(habit);
    } else {
      const idx = mockStore.habits.findIndex(h => String(h._id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Habit not found" });

      const habit = mockStore.habits[idx];
      if (isSameDay(habit.lastCheckedIn, now)) {
        return res.status(400).json({ error: "Already checked in today" });
      }

      let newStreak = 1;
      if (isYesterday(habit.lastCheckedIn)) {
        newStreak = (habit.streak || 0) + 1;
      }

      mockStore.habits[idx] = {
        ...habit,
        streak: newStreak,
        lastCheckedIn: now.toISOString(),
        checkIns: [...(habit.checkIns || []), { date: now.toISOString(), note: note || "" }],
        updatedAt: now.toISOString()
      };
      return res.json(mockStore.habits[idx]);
    }
  } catch (error) {
    next(error);
  }
};

export const deleteHabit = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (isDBConnected()) {
      const deleted = await Habit.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Habit not found" });
    } else {
      const idx = mockStore.habits.findIndex(h => String(h._id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Habit not found" });
      mockStore.habits.splice(idx, 1);
    }
    res.json({ message: "Habit deleted successfully" });
  } catch (error) {
    next(error);
  }
};
