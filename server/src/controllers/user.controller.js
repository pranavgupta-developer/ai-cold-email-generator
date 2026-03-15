import { z } from 'zod';
import User from '../models/User.js';
import UsageLog from '../models/UsageLog.js';
import Email from '../models/Email.js';

// ─── Zod Schemas ──────────────────────────────────────────────────────────────

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
  email: z.string().email('Invalid email address').toLowerCase().optional(),
});

const updatePreferencesSchema = z.object({
  defaultTone: z.enum(['formal', 'conversational', 'bold', 'empathetic', 'humorous']).optional(),
  defaultGoal: z.enum(['book_a_call', 'share_resource', 'ask_feedback', 'pitch_offer', 'recruit']).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /users/usage
 * Get current month generation usage
 */
export async function getUsage(req, res, next) {
  try {
    const usage = await UsageLog.getCurrentMonthUsage(req.user._id);
    
    return res.status(200).json({
      success: true,
      data: {
        usage,
        limit: 50,
        remaining: Math.max(0, 50 - usage),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /users/me
 * Update basic profile info (name, email)
 */
export async function updateProfile(req, res, next) {
  try {
    const result = updateProfileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { name, email } = result.data;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (email && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists',
        });
      }
      user.email = email;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /users/me/preferences
 * Update user preferences (tone, goal)
 */
export async function updatePreferences(req, res, next) {
  try {
    const result = updatePreferencesSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { defaultTone, defaultGoal } = result.data;
    const user = await User.findById(req.user._id);

    if (defaultTone) user.preferences.defaultTone = defaultTone;
    if (defaultGoal) user.preferences.defaultGoal = defaultGoal;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Preferences updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /users/me/password
 * Change current password
 */
export async function changePassword(req, res, next) {
  try {
    const result = changePasswordSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { currentPassword, newPassword } = result.data;
    const user = await User.findById(req.user._id).select('+passwordHash');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.passwordHash = newPassword;
    // Invalidate other sessions on password change
    user.refreshTokens = [];
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again on other devices.',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /users/me
 * Permanently delete account and all data
 */
export async function deleteAccount(req, res, next) {
  try {
    const userId = req.user._id;

    // 1. Delete all emails associated with user
    await Email.deleteMany({ user: userId });

    // 2. Delete user
    await User.findByIdAndDelete(userId);

    // 3. Clear cookie
    res.clearCookie('refreshToken', { path: '/' });

    return res.status(200).json({
      success: true,
      message: 'Account and associated data deleted permanently',
    });
  } catch (err) {
    next(err);
  }
}
