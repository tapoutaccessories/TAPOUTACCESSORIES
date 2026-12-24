import { v2 as cloudinary } from 'cloudinary';
import { getEnv, isCloudinaryConfigured } from './env.js';

let configured = false;

function ensureCloudinary() {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.'
    );
    err.status = 503;
    err.code = 'CLOUDINARY_NOT_CONFIGURED';
    throw err;
  }

  if (!configured) {
    const env = getEnv();
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

export async function uploadImageBuffer(buffer, { publicId, folder = 'tapout-accessories/products' } = {}) {
  const sdk = ensureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: 'image',
      format: 'webp',
      quality: 'auto:good',
      transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
      overwrite: Boolean(publicId),
      unique_filename: !publicId,
    };

    if (publicId) {
      uploadOptions.public_id = publicId;
    }

    const stream = sdk.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) return reject(error);
      return resolve({
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
      });
    });

    stream.end(buffer);
  });
}

export async function uploadLocalImageFile(filePath, { publicId, folder = 'tapout-accessories/products' } = {}) {
  const sdk = ensureCloudinary();
  const result = await sdk.uploader.upload(filePath, {
    folder,
    public_id: publicId,
    overwrite: true,
    resource_type: 'image',
    format: 'webp',
    quality: 'auto:good',
  });
  return {
    url: result.secure_url,
    public_id: result.public_id,
  };
}
