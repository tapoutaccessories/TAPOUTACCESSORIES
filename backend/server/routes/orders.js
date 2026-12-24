import express from 'express';
import { calculateOrderTotals } from '../../config/store.js';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { createOrderSchema, formatZodError } from '../lib/validators.js';

const router = express.Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

router.post('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { items: requestedItems, couponCode } = parsed.data;
    const supabase = getSupabaseAdmin();

    const uuidIds = [
      ...new Set(
        requestedItems
          .map((i) => i.productId)
          .filter((id) => id && UUID_REGEX.test(id))
      ),
    ];
    const slugs = [
      ...new Set(
        requestedItems
          .map((i) => (i.slug ? i.slug.toLowerCase() : null))
          .filter(Boolean)
      ),
    ];

    const matchedProducts = new Map();

    if (uuidIds.length > 0) {
      const { data: byIds, error } = await supabase
        .from('products')
        .select('id, name, slug, price, sizes, option_label, in_stock, images')
        .in('id', uuidIds);
      if (error) return next(error);
      for (const p of byIds || []) {
        matchedProducts.set(p.id, p);
        matchedProducts.set(p.slug, p);
      }
    }

    if (slugs.length > 0) {
      const { data: bySlugs, error } = await supabase
        .from('products')
        .select('id, name, slug, price, sizes, option_label, in_stock, images')
        .in('slug', slugs);
      if (error) return next(error);
      for (const p of bySlugs || []) {
        matchedProducts.set(p.id, p);
        matchedProducts.set(p.slug, p);
      }
    }

    const canonicalItems = [];
    let subtotal = 0;

    for (const reqItem of requestedItems) {
      const product =
        (reqItem.productId && matchedProducts.get(reqItem.productId)) ||
        (reqItem.slug && matchedProducts.get(reqItem.slug.toLowerCase()));

      if (!product) {
        return res.status(400).json({
          error: `One or more items in your bag are no longer available (${reqItem.slug || reqItem.productId}). Please refresh your bag.`,
        });
      }

      if (!product.in_stock) {
        return res.status(409).json({
          error: `"${product.name}" is currently out of stock. Remove it from your bag to continue.`,
        });
      }

      const unitPrice = Number(product.price);
      const quantity = Number(reqItem.quantity);
      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;

      canonicalItems.push({
        product_id: product.id,
        slug: product.slug,
        name: product.name,
        option_label: product.option_label || 'Size',
        selected_option: reqItem.selectedOption,
        quantity,
        unit_price: unitPrice,
        line_total: lineTotal,
        image: product.images?.[0] || null,
      });
    }

    const totals = calculateOrderTotals({ subtotal, couponCode });

    const { data: createdOrder, error: insertError } = await supabase
      .from('orders')
      .insert({
        items: canonicalItems,
        subtotal: totals.subtotal,
        discount_amount: totals.discountAmount,
        coupon_code: totals.couponCode,
        shipping_charge: totals.shippingCharge,
        grand_total: totals.grandTotal,
      })
      .select(
        'id, order_number, items, subtotal, discount_amount, coupon_code, shipping_charge, grand_total, created_at'
      )
      .single();

    if (insertError) return next(insertError);

    return res.status(201).json({ order: createdOrder });
  } catch (err) {
    return next(err);
  }
});

export default router;
