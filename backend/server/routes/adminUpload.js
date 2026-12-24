import express from 'express';
import multer from 'multer';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImageBuffer } from '../lib/cloudinary.js';

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per image
    files: 8,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error('Only JPEG, PNG, WebP, and AVIF images are allowed.');
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

router.use(requireAdmin);

router.post('/', (req, res, next) => {
  upload.any()(req, res, async (multerErr) => {
    if (multerErr) {
      if (multerErr.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Each image must be 5 MB or smaller.' });
      }
      if (multerErr.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ error: 'Upload at most 8 images at once.' });
      }
      return res.status(multerErr.status || 400).json({ error: multerErr.message });
    }

    try {
      res.set('Cache-Control', 'no-store');
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        return res.status(400).json({ error: 'Please select at least one image to upload.' });
      }

      const uploaded = await Promise.all(
        files.map((file) =>
          uploadImageBuffer(file.buffer, {
            folder: 'tapout-accessories/products',
          })
        )
      );

      return res.status(201).json({
        urls: uploaded.map((item) => item.url),
        images: uploaded,
      });
    } catch (err) {
      return next(err);
    }
  });
});

export default router;
