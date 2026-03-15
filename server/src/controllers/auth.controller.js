import { z } from 'zod';
import crypto from 'crypto';
import User from '../models/User.js';
import { sendEmail } from '../utils/email.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

// ─── Zod Schemas ──────────────────────────────────────────────────────────────

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
});

const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long'),
  token: z.string().min(1, 'Token is required'),
});

// ─── Cookie Config ────────────────────────────────────────────────────────────

const REFRESH_COOKIE_NAME = 'refreshToken';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,           // inaccessible to JS — XSS safe
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    path: '/',
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /auth/register
 */
export async function register(req, res, next) {
  try {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { name, email, password } = result.data;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    // passwordHash field triggers the bcrypt pre-save hook
    const user = await User.create({ name, email, passwordHash: password });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Persist the refresh token (re-fetch with +refreshTokens)
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: refreshToken },
    });

    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /auth/login
 */
export async function login(req, res, next) {
  try {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { email, password } = result.data;

    // Explicitly select sensitive fields for this operation
    const user = await User.findOne({ email }).select('+passwordHash +refreshTokens');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Append new refresh token (supports multiple devices)
    user.refreshTokens.push(refreshToken);
    await user.save();

    setRefreshCookie(res, refreshToken);

    return res.status(200).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /auth/logout  (requires valid access token via protect middleware)
 */
export async function logout(req, res, next) {
  try {
    const tokenFromCookie = req.cookies[REFRESH_COOKIE_NAME];

    if (tokenFromCookie) {
      // Remove this specific refresh token from the user's list
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { refreshTokens: tokenFromCookie },
      });
    }

    clearRefreshCookie(res);

    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /auth/refresh  (no access token needed — uses httpOnly refresh cookie)
 */
export async function refresh(req, res, next) {
  try {
    const incomingToken = req.cookies[REFRESH_COOKIE_NAME];

    if (!incomingToken) {
      return res.status(401).json({ success: false, message: 'No refresh token provided' });
    }

    // Verify the token signature and expiry
    let payload;
    try {
      payload = verifyRefreshToken(incomingToken);
    } catch {
      clearRefreshCookie(res);
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }

    // Check the token exists in the user's stored list (rotation security)
    const user = await User.findById(payload.sub).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(incomingToken)) {
      // Possible token reuse — invalidate ALL tokens for this user
      if (user) {
        user.refreshTokens = [];
        await user.save();
      }
      clearRefreshCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Refresh token reuse detected — please log in again',
      });
    }

    // Rotate: remove old, generate new pair
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    user.refreshTokens = user.refreshTokens.filter((t) => t !== incomingToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    setRefreshCookie(res, newRefreshToken);

    return res.status(200).json({ success: true, accessToken: newAccessToken });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /auth/me  (protected)
 */
export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      preferences: req.user.preferences,
      createdAt: req.user.createdAt,
    },
  });
}

/**
 * POST /auth/forgot-password
 */
export async function forgotPassword(req, res, next) {
  try {
    const result = forgotPasswordSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { email } = result.data;
    const user = await User.findOne({ email });

    if (!user) {
      // Return success even if user not found to prevent email enumeration
      return res.status(200).json({ success: true, message: 'If an account exists, a password reset email was sent.' });
    }

    // Generate unhashed token for email
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Hash token for database storage (SHA-256)
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save();

    // Send email
    const resetURL = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
    
    const message = `
      <div style="font-family: sans-serif; line-height: 1.5; color: #333;">
        <h2>Password Reset Request</h2>
        <p>You are receiving this email because you (or someone else) have requested the reset of a password for your MailCraft AI account.</p>
        <p>Please click on the following link, or paste this into your browser to complete the process:</p>
        <div style="margin: 20px 0;">
          <a href="${resetURL}" style="background-color: #6366F1; color: white; padding: 12px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p style="font-size: 14px; color: #666;">If you did not request this, please ignore this email and your password will remain unchanged. This link is valid for 10 minutes.</p>
      </div>
    `;

    try {
      await sendEmail({
        to: user.email,
        subject: 'MailCraft AI - Password Reset Request',
        html: message,
      });

      res.status(200).json({ success: true, message: 'If an account exists, a password reset email was sent.' });
    } catch (err) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      
      console.error('Email send error:', err);
      return res.status(500).json({ success: false, message: 'Error sending email. Try again later.' });
    }
  } catch (err) {
    next(err);
  }
}

/**
 * POST /auth/reset-password
 */
export async function resetPassword(req, res, next) {
  try {
    const result = resetPasswordSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { token, password } = result.data;

    // Hash token to compare with database
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Token is invalid or has expired' });
    }

    // Set new password (pre-save hook will hash it)
    user.passwordHash = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    
    // Invalidate ALL existing sessions by clearing refresh tokens
    user.refreshTokens = [];
    
    await user.save();

    // Automatically log them in
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokens.push(refreshToken);
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/',
    });

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
      accessToken,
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
