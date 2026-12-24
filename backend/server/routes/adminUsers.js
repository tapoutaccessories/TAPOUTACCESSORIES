import express from 'express';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '../lib/supabase.js';
import {
  createAdminSchema,
  updateAdminStatusSchema,
  resetAdminPasswordSchema,
  uuidParamSchema,
  formatZodError,
} from '../lib/validators.js';
import { requireAdmin, requireSuperAdmin } from '../middleware/auth.js';

const router = express.Router();
const BCRYPT_COST = 12;

router.use(requireAdmin, requireSuperAdmin);

router.get('/', async (_req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .select('id, username, role, is_active, created_at, updated_at')
      .order('created_at', { ascending: true });

    if (error) return next(error);
    return res.json({ admins: data || [] });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const parsed = createAdminSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_COST);
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('admins')
      .insert({
        username: parsed.data.username,
        password_hash: passwordHash,
        role: 'admin',
        is_active: true,
      })
      .select('id, username, role, is_active, created_at, updated_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res
          .status(409)
          .json({ error: `Username "${parsed.data.username}" is already taken.` });
      }
      return next(error);
    }

    return res.status(201).json({ admin: data });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid admin ID' });
    }

    const parsed = updateAdminStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    if (idCheck.data === req.admin.id && parsed.data.is_active === false) {
      return res
        .status(400)
        .json({ error: 'You cannot disable your own active super_admin account.' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .update({ is_active: parsed.data.is_active })
      .eq('id', idCheck.data)
      .select('id, username, role, is_active, created_at, updated_at')
      .maybeSingle();

    if (error) return next(error);
    if (!data) {
      return res.status(404).json({ error: 'Admin account not found' });
    }

    return res.json({ admin: data });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/password', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid admin ID' });
    }

    const parsed = resetAdminPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_COST);
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('admins')
      .update({ password_hash: passwordHash })
      .eq('id', idCheck.data)
      .select('id, username, role, is_active, updated_at')
      .maybeSingle();

    if (error) return next(error);
    if (!data) {
      return res.status(404).json({ error: 'Admin account not found' });
    }

    return res.json({ admin: data });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const idCheck = uuidParamSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return res.status(400).json({ error: 'Invalid admin ID' });
    }

    if (idCheck.data === req.admin.id) {
      return res
        .status(400)
        .json({ error: 'You cannot delete your own super_admin account.' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .delete()
      .eq('id', idCheck.data)
      .select('id, username')
      .maybeSingle();

    if (error) return next(error);
    if (!data) {
      return res.status(404).json({ error: 'Admin account not found' });
    }

    return res.json({ deleted: data });
  } catch (err) {
    return next(err);
  }
});

export default router;
