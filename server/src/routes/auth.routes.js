import { Router } from 'express';
import { register, login, logout, refresh, getMe, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes (valid access token required)
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

export default router;
