import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    frequency: {
      type: String,
      enum: ["daily", "weekly"],
      default: "daily"
    },
    color: { type: String, default: "#7c6ff7" },
    icon: { type: String, default: "⭐" },
    streak: { type: Number, default: 0 },
    lastCheckedIn: { type: Date, default: null },
    checkIns: [
      {
        date: { type: Date, default: Date.now },
        note: { type: String, default: "" }
      }
    ]
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Habit', habitSchema);
