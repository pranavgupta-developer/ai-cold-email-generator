import mongoose from 'mongoose';

const followUpSchema = new mongoose.Schema(
  {
    step: { type: Number, required: true },
    sendAfterDays: { type: Number, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
  },
  { _id: false }
);

const emailSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Sender info (snapshot at time of generation)
    senderName: { type: String, required: true, trim: true },
    senderCompany: { type: String, required: true, trim: true },
    senderOffer: { type: String, required: true },

    // Recipient info
    recipientName: { type: String, required: true, trim: true },
    recipientCompany: { type: String, required: true, trim: true },
    recipientTitle: { type: String, required: true, trim: true },
    recipientIndustry: { type: String, required: true, trim: true },
    recipientContext: { type: String, default: '' },

    // Generation parameters
    tone: {
      type: String,
      enum: ['formal', 'conversational', 'bold', 'empathetic', 'humorous'],
      required: true,
    },
    goal: {
      type: String,
      enum: ['book_a_call', 'share_resource', 'ask_feedback', 'pitch_offer', 'recruit'],
      required: true,
    },

    // AI-generated content
    subject: { type: String, required: true },
    body: { type: String, required: true },
    subjectAlternatives: { type: [String], default: [] },

    // Follow-up sequence (optional)
    followUpSequence: { type: [followUpSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient user history queries
emailSchema.index({ userId: 1, createdAt: -1 });
emailSchema.index({ userId: 1, tone: 1 });
emailSchema.index({ userId: 1, goal: 1 });

const Email = mongoose.model('Email', emailSchema);

export default Email;
