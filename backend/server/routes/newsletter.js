import express from 'express';
import rateLimit from 'express-rate-limit';
import { getEnv } from '../lib/env.js';
import { formatZodError, newsletterSchema } from '../lib/validators.js';

const router = express.Router();

const newsletterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many signup attempts. Please wait a few minutes and try again.',
  },
});

function formatIST(date) {
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date)} IST`;
}

router.post('/', newsletterLimiter, async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { googleSheetsWebhookUrl } = getEnv();
    if (!googleSheetsWebhookUrl) {
      return res.status(503).json({
        error:
          'Newsletter Google Sheet webhook is not configured. Set GOOGLE_SHEETS_WEBHOOK_URL in backend/.env.',
      });
    }

    const now = new Date();
    const payload = {
      email: parsed.data.email,
      source: parsed.data.source,
      submitted_at_ist: formatIST(now),
      submitted_at_iso: now.toISOString(),
    };

    const response = await fetch(googleSheetsWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: AbortSignal.timeout(25000),
    });

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();

    if (!response.ok) {
      return res.status(502).json({
        error: 'Could not save your email right now. Please try again shortly.',
      });
    }

    if (!contentType.includes('application/json')) {
      console.error(
        '[newsletter] Google Sheets webhook returned non-JSON response (check Apps Script access = Anyone).'
      );
      return res.status(502).json({
        error:
          'Google Sheets webhook is not publicly accessible. Deploy the Apps Script web app with "Who has access: Anyone".',
      });
    }

    let data = {};
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }

    if (data.ok === false) {
      return res.status(502).json({
        error: data.error || 'Could not record email in Google Sheet.',
      });
    }

    return res.status(201).json({
      ok: true,
      duplicate: Boolean(data.duplicate),
      email: parsed.data.email,
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      return res.status(504).json({
        error: 'Timed out connecting to Google Sheets. Please try again.',
      });
    }
    return next(err);
  }
});

export default router;
