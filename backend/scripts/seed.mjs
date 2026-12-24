import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { getSupabaseAdmin } from '../server/lib/supabase.js';
import { isCloudinaryConfigured } from '../server/lib/env.js';
import { uploadLocalImageFile } from '../server/lib/cloudinary.js';
import { initialProducts } from '../data/initialProducts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const FRONTEND_PUBLIC_DIR = path.resolve(__dirname, '../../frontend/public');
const BCRYPT_COST = 12;

async function seedSuperAdmin(supabase) {
  const rawUsername = process.env.SUPER_ADMIN_USERNAME || '';
  const rawPassword = process.env.SUPER_ADMIN_PASSWORD || '';
  const username = rawUsername.trim().toLowerCase();

  if (!username || username.length < 3) {
    throw new Error('SUPER_ADMIN_USERNAME must be set (at least 3 characters) in backend/.env.');
  }
  if (!rawPassword || rawPassword.length < 8) {
    throw new Error('SUPER_ADMIN_PASSWORD must be set (at least 8 characters) in backend/.env.');
  }

  const { data: existingByName, error: findErr } = await supabase
    .from('admins')
    .select('id, username, role, is_active')
    .eq('username', username)
    .maybeSingle();

  if (findErr) throw findErr;

  if (existingByName) {
    console.log(
      `[seed] Super admin "${username}" already exists (role: ${existingByName.role}). Skipping password overwrite.`
    );
    return;
  }

  // If a super_admin already exists under an older username, rename it cleanly instead of duplicating
  const { data: existingSuper, error: superErr } = await supabase
    .from('admins')
    .select('id, username, role')
    .eq('role', 'super_admin')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (superErr) throw superErr;

  if (existingSuper) {
    const { error: renameErr } = await supabase
      .from('admins')
      .update({ username })
      .eq('id', existingSuper.id);
    if (renameErr) throw renameErr;
    console.log(
      `[seed] Renamed existing super_admin from "${existingSuper.username}" to "${username}".`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_COST);

  const { error: insertErr } = await supabase.from('admins').insert({
    username,
    password_hash: passwordHash,
    role: 'super_admin',
    is_active: true,
  });

  if (insertErr) throw insertErr;
  console.log(`[seed] Created initial super_admin account "${username}" (password securely hashed with bcrypt cost ${BCRYPT_COST}).`);
}

async function resolveProductImages(images, uploadCache, shouldUpload) {
  if (!shouldUpload) return images;

  const resolved = [];
  for (const img of images) {
    if (img.startsWith('http://') || img.startsWith('https://')) {
      resolved.push(img);
      continue;
    }

    if (uploadCache.has(img)) {
      resolved.push(uploadCache.get(img));
      continue;
    }

    const localPath = path.join(FRONTEND_PUBLIC_DIR, img.replace(/^\/+/, ''));
    try {
      await fs.access(localPath);
      const publicId = path.basename(img, path.extname(img));
      const uploaded = await uploadLocalImageFile(localPath, {
        publicId,
        folder: 'tapout-accessories/products',
      });
      uploadCache.set(img, uploaded.url);
      resolved.push(uploaded.url);
    } catch (err) {
      console.warn(`[seed] Could not upload ${img} to Cloudinary (${err.message}); keeping path ${img}`);
      resolved.push(img);
    }
  }
  return resolved;
}

async function seedProducts(supabase) {
  const skipUpload = process.argv.includes('--skip-cloudinary');
  const shouldUpload = !skipUpload && isCloudinaryConfigured();

  if (shouldUpload) {
    console.log('[seed] Cloudinary credentials detected — uploading local product images to Cloudinary...');
  } else {
    console.log('[seed] Cloudinary upload skipped — keeping local /images/products/*.webp paths.');
  }

  const uploadCache = new Map();
  let seededCount = 0;

  for (const product of initialProducts) {
    const resolvedImages = await resolveProductImages(
      product.images,
      uploadCache,
      shouldUpload
    );

    const payload = {
      name: product.name,
      slug: product.slug,
      category: product.category,
      description: product.description,
      features: product.features,
      price: product.price,
      original_price: product.original_price,
      sizes: product.sizes,
      option_label: product.option_label,
      finish: product.finish,
      material: product.material,
      images: resolvedImages,
      badge: product.badge,
      rating: product.rating,
      rating_count: product.rating_count,
      in_stock: product.in_stock,
      is_new: product.is_new,
    };

    const { error } = await supabase
      .from('products')
      .upsert(payload, { onConflict: 'slug' });

    if (error) {
      throw new Error(`Failed to upsert product "${product.slug}": ${error.message}`);
    }
    seededCount += 1;
  }

  console.log(`[seed] Upserted ${seededCount} products into Supabase.`);
}

async function main() {
  console.log('[seed] Starting Tap Out Accessories database seed...');
  const supabase = getSupabaseAdmin();
  await seedSuperAdmin(supabase);
  await seedProducts(supabase);
  console.log('[seed] Completed successfully.');
}

main().catch((err) => {
  console.error('[seed] Failed:', err.message);
  process.exit(1);
});
