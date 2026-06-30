import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    deadline: { type: Date, required: true },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium"
    },
    category: {
      type: String,
      enum: ["study", "work", "personal", "health", "other"],
      default: "other"
    },
    estimatedMinutes: { type: Number, default: 30 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    aiSuggestion: { type: String, default: "" },
    tags: [{ type: String }]
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Task', taskSchema);
