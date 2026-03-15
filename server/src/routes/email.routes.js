import { Router } from 'express';
import { generateEmail, saveEmail, generateFollowUps, getEmails, deleteEmail } from '../controllers/email.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// Rate limit: Max 10 requests per hour per user/IP
const generationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: { success: false, message: 'Too many emails generated. Try again in an hour.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// All email routes are protected
router.use(protect);

// POST /emails/generate
router.post('/generate', generationLimiter, generateEmail);

// POST /emails/generate-followups
router.post('/generate-followups', generationLimiter, generateFollowUps);
// POST /emails (Save an email to history)
router.post('/', saveEmail);

// GET /emails (List emails with pagination)
router.get('/', getEmails);

// DELETE /emails/:id (Delete email by id)
router.delete('/:id', deleteEmail);

export default router;
