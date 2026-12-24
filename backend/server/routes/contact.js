import express from 'express';
import rateLimit from 'express-rate-limit';
import { getEnv } from '../lib/env.js';
import { contactSchema, formatZodError } from '../lib/validators.js';

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many messages sent recently. Please wait a few minutes and try again.',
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

router.post('/', contactLimiter, async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { googleSheetsContactWebhookUrl } = getEnv();
    if (!googleSheetsContactWebhookUrl) {
      return res.status(503).json({
        error:
          'Contact Google Sheet webhook is not configured. Set GOOGLE_SHEETS_CONTACT_WEBHOOK_URL in backend/.env.',
      });
    }

    const now = new Date();
    const payload = {
      type: 'contact',
      source: 'contact-form',
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      subject: parsed.data.subject,
      message: parsed.data.message,
      submitted_at_ist: formatIST(now),
      submitted_at_iso: now.toISOString(),
    };

    const response = await fetch(googleSheetsContactWebhookUrl, {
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
        error: 'Could not save your message right now. Please try again shortly.',
      });
    }

    if (!contentType.includes('application/json')) {
      console.error(
        '[contact] Google Sheets webhook returned non-JSON response (check Apps Script access = Anyone).'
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
        error: data.error || 'Could not record your message in Google Sheet.',
      });
    }

    return res.status(201).json({ ok: true });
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
