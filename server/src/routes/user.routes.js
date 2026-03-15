import { Router } from 'express';
import {
  updateProfile,
  updatePreferences,
  changePassword,
  deleteAccount,
  getUsage,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { getMe } from '../controllers/auth.controller.js';

const router = Router();

// All routes are protected
router.use(protect);

// GET /users/usage
router.get('/usage', getUsage);

// Profile routes
// GET /users/me (re-using existing getMe but under /users)
router.get('/me', getMe);

// PUT /users/me
router.put('/me', updateProfile);

// PATCH /users/me/preferences
router.patch('/me/preferences', updatePreferences);

// PATCH /users/me/password
router.patch('/me/password', changePassword);

// DELETE /users/me
router.delete('/me', deleteAccount);

export default router;
