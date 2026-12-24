import express from 'express';
import { getSupabaseAdmin } from '../lib/supabase.js';

const router = express.Router();

const PRODUCT_SELECT =
  'id, name, slug, category, description, features, price, original_price, discount_percentage, sizes, option_label, finish, material, images, badge, rating, rating_count, in_stock, is_new, created_at, updated_at';

router.get('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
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
          `name.ilike.%${safe}%,material.ilike.%${safe}%,category.ilike.%${safe}%,slug.ilike.%${safe}%`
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

router.get('/:slug', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!slug) {
      return res.status(400).json({ error: 'Product slug is required' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('slug', slug)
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

export default router;
