import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    company: { type: String, trim: true },
    jobTitle: { type: String, trim: true },
    linkedinUrl: { type: String, trim: true },
    industry: { type: String, trim: true },
    website: { type: String, trim: true },
    additionalData: {
      type: Map,
      of: String,
      default: {},
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    error: { type: String },
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ campaignId: 1, status: 1 });
leadSchema.index({ email: 1 });

const Lead = mongoose.model('Lead', leadSchema);

export default Lead;
