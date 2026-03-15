import mongoose from 'mongoose';

const usageLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    month: {
      type: String, // e.g. "2025-07"
      required: true,
      match: [/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'],
    },
    generationCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastGeneratedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index: one document per user per month
usageLogSchema.index({ userId: 1, month: 1 }, { unique: true });

// Static method to increment usage count for a user in the current month
usageLogSchema.statics.incrementUsage = async function (userId) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  return this.findOneAndUpdate(
    { userId, month },
    {
      $inc: { generationCount: 1 },
      $set: { lastGeneratedAt: now },
    },
    { upsert: true, new: true }
  );
};

// Static method to get usage for a user in the current month
usageLogSchema.statics.getCurrentMonthUsage = async function (userId) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const log = await this.findOne({ userId, month });
  return log ? log.generationCount : 0;
};

const UsageLog = mongoose.model('UsageLog', usageLogSchema);

export default UsageLog;
