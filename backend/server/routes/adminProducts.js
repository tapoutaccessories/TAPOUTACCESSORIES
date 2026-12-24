import express from 'express';
import { getSupabaseAdmin } from '../lib/supabase.js';
import {
  productPayloadSchema,
  stockPatchSchema,
  uuidParamSchema,
  formatZodError,
} from '../lib/validators.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const PRODUCT_SELECT =
  'id, name, slug, category, description, features, price, original_price, discount_percentage, sizes, option_label, finish, material, images, badge, rating, rating_count, in_stock, is_new, created_at, updated_at';

router.use(requireAdmin);

router.get('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .order('created_at', { ascending: false });

    const category = String(req.query.category || '').trim().toLowerCase();
    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const search = String(req.query.search || '').trim();
    if (search) {
      const safe = search.replace(/[%_,()]/g, '');
      if (safe) {
        query = query.or(
          `name.ilike.%${safe}%,slug.ilike.%${safe}%,material.ilike.%${safe}%`
        );
      }
    }

    const { data, error } = await query;
    if (error) return next(error);

    return res.json({ products: data || [] });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const parsed = productPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .insert(parsed.data)
      .select(PRODUCT_SELECT)
      .single();

    if (error) {
      if (error.code === '23505') {
        return res
          .status(409)
          .json({ error: `A product with slug "${parsed.data.slug}" already exists.` });
      }
      return next(error);
    }

    return res.status(201).json({ product: data });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const parsed = productPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .update(parsed.data)
      .eq('id', idCheck.data)
      .select(PRODUCT_SELECT)
      .maybeSingle();

    if (error) {
      if (error.code === '23505') {
        return res
          .status(409)
          .json({ error: `Another product already uses slug "${parsed.data.slug}".` });
      }
      return next(error);
    }

    if (!data) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json({ product: data });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/stock', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const parsed = stockPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .update({ in_stock: parsed.data.in_stock })
      .eq('id', idCheck.data)
      .select(PRODUCT_SELECT)
      .maybeSingle();

    if (error) return next(error);
    if (!data) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json({ product: data });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', idCheck.data)
      .select('id, name, slug')
      .maybeSingle();

    if (error) return next(error);
    if (!data) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json({ deleted: data });
  } catch (err) {
    return next(err);
  }
});

export default router;
