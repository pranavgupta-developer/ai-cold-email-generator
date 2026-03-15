import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      index: true,
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true,
    },
    // Email content
    emailSubject: { type: String },
    emailBody: { type: String },
    
    // LinkedIn content
    linkedinMessage: { type: String },
    
    // Follow-up sequence
    followUps: [
      {
        day: { type: Number },
        content: { type: String },
        type: { type: String, enum: ['email', 'linkedin'], default: 'email' },
      },
    ],
    
    status: {
      type: String,
      enum: ['draft', 'generated', 'sent_email', 'sent_linkedin', 'completed', 'failed'],
      default: 'draft',
    },
    lastSentAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ campaignId: 1, status: 1 });
messageSchema.index({ leadId: 1 }, { unique: true });

const Message = mongoose.model('Message', messageSchema);

export default Message;
