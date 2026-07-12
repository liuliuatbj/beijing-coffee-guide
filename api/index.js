import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function requireSupabase() {
  if (!supabase) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return supabase;
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0, must-revalidate');
  res.setHeader('CDN-Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store, max-age=0');
}

function validateShop(body) {
  const errors = [];
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) errors.push('店名 name 为必填项');
  if (!body.address || typeof body.address !== 'string' || !body.address.trim()) errors.push('地址 address 为必填项');
  if (!body.hours || typeof body.hours !== 'string' || !body.hours.trim()) errors.push('营业时间 hours 为必填项');
  return errors;
}

function validateReview(body) {
  const errors = [];
  const ratingNum = Number(body.rating);
  if (Number.isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5 || (ratingNum * 10) % 5 !== 0) {
    errors.push('评分 rating 必须是 1-5 之间的数字，支持 0.5 分档');
  }
  if (!body.comment || typeof body.comment !== 'string' || !body.comment.trim()) errors.push('评论内容 comment 为必填项');
  return errors;
}

function normalizeShopPayload(body) {
  return {
    name: String(body.name || '').trim(),
    address: String(body.address || '').trim(),
    hours: String(body.hours || '').trim(),
    tags: Array.isArray(body.tags) ? body.tags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim()) : [],
    images: Array.isArray(body.images) ? body.images.filter((u) => typeof u === 'string' && u.trim()).map((u) => u.trim()) : [],
  };
}

function normalizeReviewPayload(body) {
  return {
    rating: Number(body.rating),
    comment: String(body.comment || '').trim(),
    nickname: String(body.nickname || '').trim(),
  };
}

async function mergeShops(q, tag, sort) {
  const db = requireSupabase();
  let query = db.from('shops').select('*');
  if (q) {
    query = query.or(`name.ilike.%${q}%,address.ilike.%${q}%`);
    // tags filtering is done client-side after fetch
  }

  const { data: shops, error } = await query;
  if (error) throw error;

  const shopIds = shops.map((s) => s.id);
  const { data: reviews } = await db.from('reviews').select('*').in('shop_id', shopIds);

  let merged = shops.map((shop) => ({
    ...shop,
    reviews: reviews.filter((r) => r.shop_id === shop.id),
  }));

  if (tag) {
    const lowerTag = tag.toLowerCase();
    merged = merged.filter((shop) => shop.tags.some((t) => t.toLowerCase().includes(lowerTag)));
  }

  if (sort === 'rating') {
    merged.sort((a, b) => {
      const avgA = a.reviews.length ? a.reviews.reduce((s, r) => s + r.rating, 0) / a.reviews.length : 0;
      const avgB = b.reviews.length ? b.reviews.reduce((s, r) => s + r.rating, 0) / b.reviews.length : 0;
      return avgB - avgA;
    });
  } else if (sort === 'name') {
    merged.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  } else if (sort === 'newest') {
    merged.sort((a, b) => {
      const aTime = a.id.startsWith('shop-') ? 0 : Number(a.id.split('-')[1]) || 0;
      const bTime = b.id.startsWith('shop-') ? 0 : Number(b.id.split('-')[1]) || 0;
      return bTime - aTime;
    });
  }

  return merged;
}

async function mergeShopById(id) {
  const db = requireSupabase();
  const { data: shop, error } = await db.from('shops').select('*').eq('id', id).single();
  if (error || !shop) return null;
  const { data: reviews } = await db.from('reviews').select('*').eq('shop_id', id);
  return { ...shop, reviews: reviews || [] };
}

async function getStats() {
  const db = requireSupabase();
  const { count: totalShops } = await db.from('shops').select('*', { count: 'exact', head: true });
  const { count: totalReviews } = await db.from('reviews').select('*', { count: 'exact', head: true });
  const { data: reviews } = await db.from('reviews').select('rating');
  const averageRating =
    reviews && reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(2))
      : 0;
  return { totalShops: totalShops || 0, totalReviews: totalReviews || 0, averageRating };
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const path = url.pathname.replace('/api', '').replace(/^\//, '');
    const segments = path.split('/').filter(Boolean);

    // Health
    if (segments.length === 1 && segments[0] === 'health' && req.method === 'GET') {
      return res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    }

    // Stats
    if (segments.length === 1 && segments[0] === 'stats' && req.method === 'GET') {
      const stats = await getStats();
      return res.status(200).json(stats);
    }

    // Shops list / create
    if (segments.length === 1 && segments[0] === 'shops') {
      if (req.method === 'GET') {
        const { q, tag, sort, limit = '100', offset = '0' } = Object.fromEntries(url.searchParams);
        const all = await mergeShops(q, tag, sort);
        const start = Math.max(0, Number(offset) || 0);
        const pageSize = Math.max(1, Math.min(Number(limit) || 20, 100));
        return res.status(200).json({
          data: all.slice(start, start + pageSize),
          total: all.length,
          limit: pageSize,
          offset: start,
        });
      }

      if (req.method === 'POST') {
        const errors = validateShop(req.body);
        if (errors.length) return res.status(400).json({ error: '参数校验失败', details: errors });
        const payload = normalizeShopPayload(req.body);
        const newShop = { id: generateId('shop'), ...payload };
        const { error } = await requireSupabase().from('shops').insert(newShop);
        if (error) throw error;
        const shop = await mergeShopById(newShop.id);
        return res.status(201).json(shop);
      }
    }

    // Shop detail / update / delete
    if (segments.length === 2 && segments[0] === 'shops') {
      const id = segments[1];
      if (req.method === 'GET') {
        const shop = await mergeShopById(id);
        if (!shop) return res.status(404).json({ error: '咖啡店不存在' });
        return res.status(200).json(shop);
      }
      if (req.method === 'PUT') {
        const errors = validateShop(req.body);
        if (errors.length) return res.status(400).json({ error: '参数校验失败', details: errors });
        const payload = normalizeShopPayload(req.body);
        const { error } = await requireSupabase().from('shops').update(payload).eq('id', id);
        if (error) throw error;
        const shop = await mergeShopById(id);
        return res.status(200).json(shop);
      }
      if (req.method === 'DELETE') {
        const { error } = await requireSupabase().from('shops').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ success: true });
      }
    }

    // Shop reviews
    if (segments.length === 3 && segments[0] === 'shops' && segments[2] === 'reviews') {
      const shopId = segments[1];
      if (req.method === 'GET') {
        const shop = await mergeShopById(shopId);
        if (!shop) return res.status(404).json({ error: '咖啡店不存在' });
        return res.status(200).json(shop.reviews);
      }
      if (req.method === 'POST') {
        const { data: shop } = await requireSupabase().from('shops').select('id').eq('id', shopId).single();
        if (!shop) return res.status(404).json({ error: '咖啡店不存在' });
        const errors = validateReview(req.body);
        if (errors.length) return res.status(400).json({ error: '参数校验失败', details: errors });
        const payload = normalizeReviewPayload(req.body);
        const newReview = { id: generateId('r'), shop_id: shopId, ...payload, date: new Date().toISOString() };
        const { error } = await requireSupabase().from('reviews').insert(newReview);
        if (error) throw error;
        return res.status(201).json(newReview);
      }
    }

    // Delete review via shop path
    if (segments.length === 4 && segments[0] === 'shops' && segments[2] === 'reviews') {
      const reviewId = segments[3];
      if (req.method === 'DELETE') {
        const { error } = await requireSupabase().from('reviews').delete().eq('id', reviewId);
        if (error) throw error;
        return res.status(200).json({ success: true });
      }
    }

    // Reviews list
    if (segments.length === 1 && segments[0] === 'reviews') {
      if (req.method === 'GET') {
        const { shopId, limit = '100', offset = '0' } = Object.fromEntries(url.searchParams);
        let query = requireSupabase().from('reviews').select('*', { count: 'exact' });
        if (shopId) query = query.eq('shop_id', shopId);
        const start = Math.max(0, Number(offset) || 0);
        const pageSize = Math.max(1, Math.min(Number(limit) || 20, 100));
        const { data, count, error } = await query.range(start, start + pageSize - 1);
        if (error) throw error;
        return res.status(200).json({ data: data || [], total: count || 0, limit: pageSize, offset: start });
      }
    }

    // Single review
    if (segments.length === 2 && segments[0] === 'reviews') {
      const id = segments[1];
      if (req.method === 'GET') {
        const { data, error } = await requireSupabase().from('reviews').select('*').eq('id', id).single();
        if (error || !data) return res.status(404).json({ error: '评价不存在' });
        return res.status(200).json(data);
      }
      if (req.method === 'PUT') {
        const errors = validateReview(req.body);
        if (errors.length) return res.status(400).json({ error: '参数校验失败', details: errors });
        const payload = normalizeReviewPayload(req.body);
        const { data, error } = await requireSupabase()
          .from('reviews')
          .update({ ...payload, date: new Date().toISOString() })
          .eq('id', id)
          .select()
          .single();
        if (error || !data) return res.status(404).json({ error: '评价不存在' });
        return res.status(200).json(data);
      }
      if (req.method === 'DELETE') {
        const { error } = await requireSupabase().from('reviews').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ success: true });
      }
    }

    return res.status(404).json({ error: '接口不存在' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message || '服务器内部错误' });
  }
}
