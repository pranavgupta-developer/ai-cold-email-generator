import { z } from 'zod';
import { SYSTEM_PROMPT, buildEmailPrompt, FOLLOW_UP_SYSTEM_PROMPT, buildFollowUpPrompt } from '../services/promptBuilder.js';
import { generateEmail as aiGenerateEmail, generateFollowUps as aiGenerateFollowUps } from '../services/aiService.js';
import Email from '../models/Email.js';
import UsageLog from '../models/UsageLog.js';

const generateEmailSchema = z.object({
  senderName: z.string().min(1, 'Sender name is required'),
  senderCompany: z.string().min(1, 'Sender company is required'),
  senderOffer: z.string().min(10, 'Please provide more details about your offer'),
  recipientName: z.string().min(1, 'Recipient name is required'),
  recipientTitle: z.string().min(1, 'Recipient title is required'),
  recipientCompany: z.string().min(1, 'Recipient company is required'),
  recipientIndustry: z.string().min(1, 'Recipient industry is required'),
  emailGoal: z.string().min(1, 'Goal is required'),
  tone: z.string().min(1, 'Tone is required'),
  recipientContext: z.string().optional(),
});

/**
 * POST /emails/generate
 */
export async function generateEmail(req, res, next) {
  try {
    // 1. Validate incoming data
    const result = generateEmailSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    // 2. Build instructions for the AI
    const userPrompt = buildEmailPrompt(result.data);
    
    // 3. Check Usage Limits (Free tier limit: 50 emails/mo)
    const currentUsage = await UsageLog.getCurrentMonthUsage(req.user._id);
    if (currentUsage >= 50) {
      return res.status(403).json({
        success: false,
        message: 'You have reached your limit of 50 emails for this month.',
      });
    }

    // 4. Call the AI service
    const generatedContent = await aiGenerateEmail(SYSTEM_PROMPT, userPrompt);

    // 5. Log Usage
    await UsageLog.incrementUsage(req.user._id);

    // 6. Return to client
    return res.status(200).json({
      success: true,
      data: generatedContent,
    });
  } catch (err) {
    next(err);
  }
}
const saveEmailSchema = z.object({
  senderName: z.string().trim().min(1),
  senderCompany: z.string().trim().min(1),
  senderOffer: z.string().trim().min(1),
  recipientName: z.string().trim().min(1),
  recipientCompany: z.string().trim().min(1),
  recipientTitle: z.string().trim().min(1),
  recipientIndustry: z.string().trim().min(1),
  recipientContext: z.string().optional(),
  tone: z.string().min(1),
  goal: z.string().min(1),
  subject: z.string().min(1),
  body: z.string().min(1),
  subjectAlternatives: z.array(z.string()).default([]),
  followUpSequence: z.array(z.object({
    step: z.number(),
    sendAfterDays: z.number(),
    subject: z.string(),
    body: z.string(),
  })).optional().default([]),
});

/**
 * POST /emails
 */
export async function saveEmail(req, res, next) {
  try {
    const result = saveEmailSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const newEmail = await Email.create({
      userId: req.user._id, // Set by the protect middleware
      ...result.data,
    });

    return res.status(201).json({
      success: true,
      data: newEmail,
    });
  } catch (err) {
    next(err);
  }
}

const generateFollowUpsSchema = z.object({
  originalSubject: z.string().min(1),
  originalBody: z.string().min(1),
  tone: z.string().min(1),
  emailGoal: z.string().min(1),
});

/**
 * POST /emails/generate-followups
 */
export async function generateFollowUps(req, res, next) {
  try {
    const result = generateFollowUpsSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const userPrompt = buildFollowUpPrompt(result.data);

    // Check Usage Limits
    const currentUsage = await UsageLog.getCurrentMonthUsage(req.user._id);
    if (currentUsage >= 50) {
      return res.status(403).json({
        success: false,
        message: 'You have reached your limit of 50 emails for this month.',
      });
    }

    const generatedContent = await aiGenerateFollowUps(FOLLOW_UP_SYSTEM_PROMPT, userPrompt);

    // Log Usage
    await UsageLog.incrementUsage(req.user._id);

    return res.status(200).json({
      success: true,
      data: generatedContent, // Array of 3 emails
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /emails
 * Get user's email history with pagination and filters
 */
export async function getEmails(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const startIndex = (page - 1) * limit;

    // Build filter query
    const query = { userId: req.user._id };
    
    if (req.query.tone) query.tone = req.query.tone;
    if (req.query.goal) query.goal = req.query.goal;

    // Fetch total and paginated docs in parallel
    const [total, emails] = await Promise.all([
      Email.countDocuments(query),
      Email.find(query)
        .sort({ createdAt: -1 })
        .skip(startIndex)
        .limit(limit)
        .lean(), // lean for faster query since we don't need mongoose instance methods
    ]);

    return res.status(200).json({
      success: true,
      count: emails.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
      data: emails,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /emails/:id
 * Delete a specific saved email
 */
export async function deleteEmail(req, res, next) {
  try {
    const email = await Email.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id, // Ensure they only delete their own email
    });

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found or you are not authorized to delete it',
      });
    }

    return res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
}
