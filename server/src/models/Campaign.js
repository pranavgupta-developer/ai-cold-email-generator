import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Campaign name is required'],
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    prompt: {
      type: String,
      required: [true, 'Campaign prompt/strategy is required'],
    },
    tone: {
      type: String,
      enum: ['formal', 'conversational', 'bold', 'empathetic', 'humorous'],
      default: 'conversational',
    },
    goal: {
      type: String,
      enum: ['book_a_call', 'share_resource', 'ask_feedback', 'pitch_offer', 'recruit', 'custom'],
      default: 'book_a_call',
    },
    status: {
      type: String,
      enum: ['draft', 'processing', 'active', 'paused', 'completed', 'failed'],
      default: 'draft',
    },
    stats: {
      totalLeads: { type: Number, default: 0 },
      processedLeads: { type: Number, default: 0 },
      emailsSent: { type: Number, default: 0 },
      linkedinSent: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      replied: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

campaignSchema.index({ userId: 1, status: 1 });
campaignSchema.index({ createdAt: -1 });

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;
