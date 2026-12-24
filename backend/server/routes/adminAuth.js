import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { STORE_CONFIG } from '../../config/store.js';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { loginSchema, formatZodError } from '../lib/validators.js';
import {
  signAdminToken,
  getSessionCookieOptions,
  clearSessionCookie,
  requireAdmin,
} from '../middleware/auth.js';

const router = express.Router();

// Precomputed dummy bcrypt hash (cost 12) for timing-safe failure on unknown username
const DUMMY_BCRYPT_HASH =
  '$2a$12$C6UzMDM.H6dfI/f/IKxGhu6C8aF0xF6h0v9oR.iQ9nV7X/n0R3e2K';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many login attempts from this IP. Please wait 15 minutes and try again.',
  },
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const username = parsed.data.username.trim().toLowerCase();
    const { password } = parsed.data;

    const supabase = getSupabaseAdmin();
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, username, password_hash, role, is_active')
      .eq('username', username)
      .maybeSingle();

    if (error) return next(error);

    const hashToCompare = admin?.password_hash || DUMMY_BCRYPT_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if (!admin || !isPasswordValid) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    if (!admin.is_active) {
      return res.status(403).json({
        error: 'This admin account has been disabled. Contact the store owner.',
      });
    }

    const token = signAdminToken(admin);
    res.cookie(STORE_CONFIG.cookieName, token, getSessionCookieOptions(req));

    return res.json({
      admin: {
        id: admin.id,
        username: admin.username,
        role: admin.role,
        is_active: admin.is_active,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (req, res) => {
  res.set('Cache-Control', 'no-store');
  clearSessionCookie(res, req);
  return res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.set('Cache-Control', 'no-store');
  return res.json({ admin: req.admin });
});

export default router;
