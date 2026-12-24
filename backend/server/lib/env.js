import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.resolve(__dirname, '../../.env');

dotenv.config({ path: ENV_PATH });

function readLocalEnvFile() {
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    return {};
  }
  try {
    return dotenv.parse(fs.readFileSync(ENV_PATH, 'utf8'));
  } catch {
    return {};
  }
}

export function getEnv() {
  const fileEnv = readLocalEnvFile();
  const read = (key, fallback = '') => {
    const fromEnv = process.env[key];
    if (fromEnv !== undefined && String(fromEnv).trim() !== '') {
      return String(fromEnv).trim();
    }
    const fromFile = fileEnv[key];
    if (fromFile !== undefined && String(fromFile).trim() !== '') {
      return String(fromFile).trim();
    }
    return fallback;
  };

  const nodeEnv = read('NODE_ENV', 'development');
  const frontendUrls = read('FRONTEND_URL', 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return {
    port: Number(read('PORT', '4000')),
    nodeEnv,
    isProd: nodeEnv === 'production',
    frontendUrls,
    crossSiteCookies: read('CROSS_SITE_COOKIES', 'false') === 'true',
    sessionSecret: read('SESSION_SECRET'),
    supabaseUrl: read('SUPABASE_URL'),
    supabaseServiceRoleKey: read('SUPABASE_SERVICE_ROLE_KEY'),
    cloudinaryCloudName: read('CLOUDINARY_CLOUD_NAME'),
    cloudinaryApiKey: read('CLOUDINARY_API_KEY'),
    cloudinaryApiSecret: read('CLOUDINARY_API_SECRET'),
    googleSheetsWebhookUrl: read('GOOGLE_SHEETS_WEBHOOK_URL'),
    googleSheetsContactWebhookUrl: read('GOOGLE_SHEETS_CONTACT_WEBHOOK_URL'),
  };
}

export function isCloudinaryConfigured() {
  const env = getEnv();
  return Boolean(
    env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
  );
}
