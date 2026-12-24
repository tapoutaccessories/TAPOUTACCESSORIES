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

function shouldUseCrossSiteCookie(req) {
  const { crossSiteCookies } = getEnv();
  if (crossSiteCookies) return true;

  const origin = req?.get?.('origin');
  const host = req?.get?.('x-forwarded-host') || req?.get?.('host');
  if (origin && host) {
    try {
      const originUrl = new URL(origin);
      const normalizedHost = String(host).split(',')[0].trim();
      if (originUrl.protocol === 'https:' && originUrl.host !== normalizedHost) {
        return true;
      }
    } catch {
      // ignore invalid origin header
    }
  }
  return false;
}

export function getSessionCookieOptions(req) {
  const { isProd } = getEnv();
  const useCrossSite = shouldUseCrossSiteCookie(req);

  const opts = {
    httpOnly: true,
    secure: useCrossSite ? true : isProd,
    sameSite: useCrossSite ? 'none' : 'lax',
    path: '/',
    maxAge: STORE_CONFIG.sessionMaxAgeMs,
  };
  if (useCrossSite) {
    opts.partitioned = true;
  }
  return opts;
}

export function clearSessionCookie(res, req) {
  const { isProd } = getEnv();
  const useCrossSite = shouldUseCrossSiteCookie(req);

  const opts = {
    httpOnly: true,
    secure: useCrossSite ? true : isProd,
    sameSite: useCrossSite ? 'none' : 'lax',
    path: '/',
  };
  if (useCrossSite) {
    opts.partitioned = true;
  }
  res.clearCookie(STORE_CONFIG.cookieName, opts);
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
      clearSessionCookie(res, req);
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
      clearSessionCookie(res, req);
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
