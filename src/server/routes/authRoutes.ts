import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { query, pool } from '../db';

export const authRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'cbctopper_super_secret_jwt_key_2026';
const OTP_EXPIRATION_MINUTES = parseInt(process.env.OTP_EXPIRATION_MINUTES || '10', 10);
const SESSION_TIMEOUT_MINUTES = parseInt(process.env.SESSION_TIMEOUT_MINUTES || '60', 10);

// Rate limiter for authentication endpoints (Max 10 requests per 15 minutes)
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    status: 'error',
    code: 429,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
    data: null
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Helper to generate 6-digit OTP
 */
function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * POST /login/request
 */
authRouter.post(
  '/login/request',
  authRateLimiter,
  [
    body('identifier').optional().trim(),
    body('email').optional().trim().isEmail().withMessage('Invalid email address format'),
    body('mobile').optional().trim()
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        code: 400,
        message: 'Validation failed',
        data: errors.array()
      });
    }

    try {
      const { email, mobile, identifier } = req.body;
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanMobile = (mobile || '').trim().replace(/\D/g, '');
      const searchId = (identifier || cleanEmail || cleanMobile || '').trim();

      if (!cleanEmail && !cleanMobile && !searchId) {
        return res.status(400).json({
          status: 'error',
          code: 400,
          message: 'Mobile number or email address is required.',
          data: null
        });
      }

      // Look up user in MySQL `users` table using prepared statements
      let users: any[] = [];
      if (cleanEmail && cleanMobile) {
        users = await query(
          'SELECT * FROM users WHERE LOWER(email) = ? AND mobile = ? LIMIT 1',
          [cleanEmail, cleanMobile]
        );
      } else if (cleanEmail) {
        users = await query(
          'SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1',
          [cleanEmail]
        );
      } else if (cleanMobile) {
        users = await query(
          'SELECT * FROM users WHERE mobile = ? LIMIT 1',
          [cleanMobile]
        );
      } else {
        users = await query(
          'SELECT * FROM users WHERE LOWER(email) = ? OR mobile = ? OR user_id = ? LIMIT 1',
          [searchId.toLowerCase(), searchId, searchId]
        );
      }

      const user = users.length > 0 ? users[0] : null;

      if (!user) {
        return res.status(404).json({
          status: 'error',
          code: 404,
          message: 'User record not found with the provided credentials.',
          data: null
        });
      }

      if (user.status && user.status.toLowerCase() !== 'active') {
        return res.status(403).json({
          status: 'error',
          code: 403,
          message: 'Your account is not active. Please contact system administrator.',
          data: null
        });
      }

      const otpCode = generateOtp();
      const expiresAt = new Date(Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000);
      const userIdentifier = user.email || user.mobile || user.user_id;

      // OTP Storage with Expiration Cleanup in MySQL `otps` table
      await query(
        'DELETE FROM otps WHERE expires_at < NOW() OR identifier = ?',
        [userIdentifier]
      );
      await query(
        'INSERT INTO otps (identifier, channel, otp_code, expires_at, attempts, is_verified) VALUES (?, ?, ?, ?, 0, 0)',
        [userIdentifier, 'SMS', otpCode, expiresAt]
      );

      return res.json({
        status: 'success',
        code: 200,
        message: 'OTP generated successfully and sent.',
        data: {
          identifier: searchId,
          expires_in_minutes: OTP_EXPIRATION_MINUTES
        },
        timestamp: new Date().toISOString()
      });

    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error processing OTP request.',
        data: null
      });
    }
  }
);

/**
 * POST /login/verify
 */
authRouter.post(
  '/login/verify',
  authRateLimiter,
  [
    body('otp').notEmpty().withMessage('OTP is required').isLength({ min: 4, max: 8 }).withMessage('Invalid OTP code length'),
    body('identifier').optional().trim(),
    body('email').optional().trim(),
    body('mobile').optional().trim()
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        code: 400,
        message: 'Validation failed',
        data: errors.array()
      });
    }

    try {
      const { email, mobile, identifier, otp } = req.body;
      const userOtp = (otp || '').toString().trim();
      const searchId = (identifier || email || mobile || '').toString().trim();

      if (!searchId || !userOtp) {
        return res.status(400).json({
          status: 'error',
          code: 400,
          message: 'Missing required parameters: identifier and otp',
          data: null
        });
      }

      // Query user using prepared statements
      const users: any[] = await query(
        'SELECT * FROM users WHERE LOWER(email) = ? OR mobile = ? OR user_id = ? LIMIT 1',
        [searchId.toLowerCase(), searchId, searchId]
      );

      const user = users.length > 0 ? users[0] : null;
      if (!user) {
        return res.status(404).json({
          status: 'error',
          code: 404,
          message: 'User record not found in database.',
          data: null
        });
      }

      // Strict OTP verification from MySQL `otps` table
      const userIdentifier = user.email || user.mobile || user.user_id;
      const otpRecords: any[] = await query(
        'SELECT * FROM otps WHERE identifier = ? AND otp_code = ? AND expires_at > NOW() AND is_verified = 0 LIMIT 1',
        [userIdentifier, userOtp]
      );

      if (!otpRecords || otpRecords.length === 0) {
        // Increment attempts on existing record if present
        await query('UPDATE otps SET attempts = attempts + 1 WHERE identifier = ?', [userIdentifier]);
        return res.status(401).json({
          status: 'error',
          code: 401,
          message: 'Invalid or expired OTP code.',
          data: null
        });
      }

      const otpRecord = otpRecords[0];

      // Sign JWT session token
      const sessionToken = jwt.sign(
        {
          user_id: user.user_id,
          role: user.role,
          email: user.email,
          mobile: user.mobile
        },
        JWT_SECRET,
        { expiresIn: `${SESSION_TIMEOUT_MINUTES}m` }
      );

      const sessionExpiresAt = new Date(Date.now() + SESSION_TIMEOUT_MINUTES * 60 * 1000);

      // MySQL Transaction: Revoke prior sessions, create active session, mark OTP verified, update last_login_at
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();

        // 1. Mark OTP verified
        await conn.execute('UPDATE otps SET is_verified = 1 WHERE id = ?', [otpRecord.id]);

        // 2. Single-device login enforcement: Revoke active user sessions
        await conn.execute('UPDATE user_sessions SET is_active = 0 WHERE user_id = ?', [user.user_id]);

        // 3. Insert active user session
        await conn.execute(
          'INSERT INTO user_sessions (user_id, session_token, is_active, expires_at, created_at) VALUES (?, ?, 1, ?, NOW())',
          [user.user_id, sessionToken, sessionExpiresAt]
        );

        // 4. Update user last login
        await conn.execute('UPDATE users SET last_login_at = NOW() WHERE user_id = ?', [user.user_id]);

        await conn.commit();
      } catch (txErr: any) {
        await conn.rollback();
        throw new Error(`Database transaction failed during login verification: ${txErr.message}`);
      } finally {
        conn.release();
      }

      const userInfo = {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        status: user.status || 'Active',
        avatar_url: user.avatar_url || null,
        created_at: user.created_at
      };

      return res.json({
        status: 'success',
        code: 200,
        message: 'Login verified successfully.',
        data: {
          user_id: user.user_id,
          name: user.name,
          role: user.role,
          session_token: sessionToken,
          user: userInfo
        },
        timestamp: new Date().toISOString()
      });

    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Internal server error verifying OTP.',
        data: null
      });
    }
  }
);

/**
 * POST /session/validate
 */
authRouter.post(
  '/session/validate',
  [
    body('sessionToken').optional().trim(),
    body('session_token').optional().trim()
  ],
  async (req: Request, res: Response) => {
    try {
      const token = req.body.sessionToken || req.body.session_token;

      if (!token) {
        return res.status(401).json({
          status: 'error',
          code: 401,
          message: 'Session token is required.',
          data: null
        });
      }

      let decoded: any;
      try {
        decoded = jwt.verify(token, JWT_SECRET);
      } catch (jwtErr) {
        return res.status(401).json({
          status: 'error',
          code: 401,
          message: 'Session token has expired or signature is invalid.',
          data: null
        });
      }

      // Query active session record in MySQL `user_sessions` table
      const sessionRows: any[] = await query(
        'SELECT * FROM user_sessions WHERE session_token = ? AND is_active = 1 AND expires_at > NOW() LIMIT 1',
        [token]
      );

      if (!sessionRows || sessionRows.length === 0) {
        return res.status(401).json({
          status: 'error',
          code: 401,
          message: 'Session token is inactive, revoked, or expired in database.',
          data: null
        });
      }

      // Query user record in MySQL `users` table
      const userRows: any[] = await query('SELECT * FROM users WHERE user_id = ? LIMIT 1', [decoded.user_id]);

      if (!userRows || userRows.length === 0) {
        return res.status(401).json({
          status: 'error',
          code: 401,
          message: 'User account associated with this session no longer exists.',
          data: null
        });
      }

      const user = userRows[0];

      return res.json({
        status: 'success',
        code: 200,
        message: 'Session token is valid.',
        data: {
          valid: true,
          user: {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            status: user.status,
            avatar_url: user.avatar_url,
            created_at: user.created_at
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error validating session.',
        data: null
      });
    }
  }
);

/**
 * POST /logout
 */
authRouter.post(
  '/logout',
  [
    body('sessionToken').optional().trim(),
    body('session_token').optional().trim()
  ],
  async (req: Request, res: Response) => {
    try {
      const token = req.body.sessionToken || req.body.session_token;
      if (token) {
        await query('UPDATE user_sessions SET is_active = 0 WHERE session_token = ?', [token]);
      }

      return res.json({
        status: 'success',
        code: 200,
        message: 'User logged out successfully.',
        data: null,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error logging out.',
        data: null
      });
    }
  }
);
