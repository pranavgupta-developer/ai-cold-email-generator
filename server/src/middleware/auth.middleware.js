import { verifyAccessToken, extractBearerToken } from '../utils/jwt.js';
import User from '../models/User.js';

/**
 * Protects routes — verifies the Bearer access token and attaches
 * a lean `req.user` object. Returns 401 on any failure.
 */
export async function protect(req, res, next) {
  try {
    const token = extractBearerToken(req.headers.authorization);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No access token provided',
      });
    }

    const payload = verifyAccessToken(token);

    // Attach lean user doc (no sensitive fields)
    const user = await User.findById(payload.sub).lean();
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    // jwt.verify throws TokenExpiredError / JsonWebTokenError
    const message =
      err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token';

    return res.status(401).json({ success: false, message });
  }
}
