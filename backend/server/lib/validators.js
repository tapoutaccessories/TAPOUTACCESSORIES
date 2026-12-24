import { z } from 'zod';
import { STORE_CONFIG } from '../../config/store.js';

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const usernameRegex = /^[a-zA-Z0-9._@-]{3,32}$/;
const emailAddressRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (val) =>
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('/images/'),
    'Image must be a valid Cloudinary URL or /images/ path'
  );

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username is too long')
    .refine(
      (v) => !emailAddressRegex.test(v),
      'Log in using your admin username, not an email address'
    ),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password is too long'),
});

export const productPayloadSchema = z
  .object({
    name: z.string().trim().min(2, 'Product name is required').max(140),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, 'Slug is required')
      .max(120)
      .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens only'),
    category: z.enum(STORE_CONFIG.categories),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2500),
    features: z
      .array(z.string().trim().min(1).max(240))
      .max(15)
      .default([]),
    price: z.coerce.number().int().min(1, 'Price must be at least ₹1').max(500000),
    original_price: z
      .union([z.coerce.number().int().min(1).max(1000000), z.null(), z.literal('')])
      .optional()
      .transform((val) => (val === '' || val === undefined ? null : val)),
    sizes: z
      .array(z.string().trim().min(1).max(40))
      .min(1, 'Provide at least one size or option value')
      .max(20),
    option_label: z.string().trim().min(1).max(40).default('Size'),
    finish: z.enum(STORE_CONFIG.finishes).default('silver'),
    material: z.string().trim().min(2).max(120).default('316L Stainless Steel'),
    images: z
      .array(imageUrlSchema)
      .min(1, 'At least one product image is required')
      .max(10),
    badge: z
      .union([z.enum(STORE_CONFIG.badges), z.null(), z.literal('')])
      .optional()
      .transform((val) => (val === '' || val === undefined ? null : val)),
    rating: z.coerce.number().min(0).max(5).default(4.8),
    rating_count: z.coerce.number().int().min(0).max(100000).default(0),
    in_stock: z.boolean().default(true),
    is_new: z.boolean().default(false),
  })
  .refine(
    (data) => data.original_price === null || data.original_price >= data.price,
    {
      message: 'Original price must be greater than or equal to selling price',
      path: ['original_price'],
    }
  );

export const stockPatchSchema = z.object({
  in_stock: z.boolean(),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).optional(),
        slug: z.string().trim().min(1).optional(),
        selectedOption: z.string().trim().min(1).max(60),
        quantity: z.coerce.number().int().min(1).max(10),
      }).refine((item) => Boolean(item.productId || item.slug), {
        message: 'Each item must include a productId or slug',
      })
    )
    .min(1, 'Your cart is empty')
    .max(30, 'Too many line items in one order'),
  couponCode: z
    .union([z.string().trim().max(40), z.null(), z.undefined()])
    .optional()
    .transform((v) => (v ? v.toUpperCase() : null)),
});

export const createAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      usernameRegex,
      'Username must be 3–32 characters using letters, numbers, @, dots, underscores, or hyphens'
    )
    .refine(
      (v) => !emailAddressRegex.test(v),
      'Use an admin username rather than an email address'
    ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
});

export const updateAdminStatusSchema = z.object({
  is_active: z.boolean(),
});

export const resetAdminPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
});

export const uuidParamSchema = z.string().uuid('Invalid resource ID');

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.')
    .max(254, 'Email address is too long.'),
  source: z
    .enum(['footer-newsletter', 'tattoos-drop-alert'])
    .optional()
    .default('footer-newsletter'),
});

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(100, 'Name is too long.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.')
    .max(254, 'Email address is too long.'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, '');
        return /^[+\d\s()-]{10,20}$/.test(val) && digits.length >= 10 && digits.length <= 15;
      },
      'Enter a valid 10-digit mobile number (e.g. +91 98765 43210).'
    ),
  subject: z
    .string()
    .trim()
    .min(2, 'Please choose a topic.')
    .max(120, 'Topic is too long.'),
  message: z
    .string()
    .trim()
    .min(12, 'Please share a few more details (at least 12 characters).')
    .max(3000, 'Message is too long.'),
});

export function formatZodError(error) {
  const first = error.issues?.[0];
  const field = first?.path?.length ? `${first.path.join('.')}: ` : '';
  return `${field}${first?.message || 'Invalid request payload'}`;
}
