import mongoose from 'mongoose';

const campaignLogSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true,
    },
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['email_sent', 'linkedin_sent', 'opened', 'replied', 'bounced', 'failed'],
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

campaignLogSchema.index({ campaignId: 1, type: 1 });
campaignLogSchema.index({ leadId: 1 });

const CampaignLog = mongoose.model('CampaignLog', campaignLogSchema);

export default CampaignLog;
