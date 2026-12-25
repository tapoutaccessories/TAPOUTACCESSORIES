import express from 'express';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { uuidParamSchema } from '../lib/validators.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAdmin);

router.get('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from('orders')
      .select(
        'id, order_number, items, subtotal, discount_amount, coupon_code, shipping_charge, grand_total, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(250);

    const search = String(req.query.search || '').trim();
    if (search) {
      const safe = search.replace(/[%_,()]/g, '');
      if (safe) {
        query = query.ilike('order_number', `%${safe}%`);
      }
    }

    const { data, error } = await query;
    if (error) return next(error);

    return res.json({ orders: data || [] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('orders')
      .delete()
      .eq('id', idCheck.data)
      .select('id, order_number')
      .maybeSingle();

    if (error) return next(error);
    if (!data) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ deleted: data });
  } catch (err) {
    return next(err);
  }
});

export default router;
