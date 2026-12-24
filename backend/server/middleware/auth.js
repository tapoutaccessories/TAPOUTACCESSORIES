import jwt from 'jsonwebtoken';
import { STORE_CONFIG } from '../../config/store.js';
import { getEnv } from '../lib/env.js';
import { getSupabaseAdmin } from '../lib/supabase.js';

function getSessionSecret() {
  const { sessionSecret } = getEnv();
  if (!sessionSecret || sessionSecret.length < 16) {
    const err = new Error(
      'SESSION_SECRET is missing or too short (minimum 16 characters required).'
    );
    err.status = 500;
    err.code = 'AUTH_MISCONFIGURED';
    throw err;
  }
  return sessionSecret;
}

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      username: admin.username,
      role: admin.role,
    },
    getSessionSecret(),
    {
      algorithm: 'HS256',
      expiresIn: STORE_CONFIG.sessionDuration,
    }
  );
}

export function getSessionCookieOptions() {
  const { isProd, crossSiteCookies } = getEnv();
  const useCrossSite = crossSiteCookies;

  return {
    httpOnly: true,
    secure: useCrossSite ? true : isProd,
    sameSite: useCrossSite ? 'none' : 'lax',
    path: '/',
    maxAge: STORE_CONFIG.sessionMaxAgeMs,
  };
}

export function clearSessionCookie(res) {
  const { isProd, crossSiteCookies } = getEnv();
  res.clearCookie(STORE_CONFIG.cookieName, {
    httpOnly: true,
    secure: crossSiteCookies ? true : isProd,
    sameSite: crossSiteCookies ? 'none' : 'lax',
    path: '/',
  });
}

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[STORE_CONFIG.cookieName];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let payload;
    try {
      payload = jwt.verify(token, getSessionSecret(), { algorithms: ['HS256'] });
    } catch {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, username, role, is_active')
      .eq('id', payload.sub)
      .maybeSingle();

    if (error) {
      return next(error);
    }

    if (!admin || !admin.is_active) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Account is disabled or no longer exists.' });
    }

    req.admin = admin;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireSuperAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== 'super_admin') {
    return res.status(403).json({ error: 'Forbidden: super_admin privileges required.' });
  }
  return next();
}
