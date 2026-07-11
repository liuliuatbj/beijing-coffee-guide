import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const SEED_DATA_DIR = path.join(__dirname, '..', 'src', 'data');
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : SEED_DATA_DIR;

const SHOPS_FILE = path.join(DATA_DIR, 'shops.json');
const IMAGES_FILE = path.join(DATA_DIR, 'images.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');

// 如果数据目录与种子目录不同，且目标文件不存在或为空，则从种子目录复制
function ensureDataFiles() {
  if (DATA_DIR === SEED_DATA_DIR) return;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const files = ['shops.json', 'images.json', 'reviews.json'];
  for (const file of files) {
    const target = path.join(DATA_DIR, file);
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8').trim() === '') {
      const source = path.join(SEED_DATA_DIR, file);
      fs.copyFileSync(source, target);
      console.log(`已复制种子数据: ${source} -> ${target}`);
    }
  }
}

ensureDataFiles();

function readJSON(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`读取 ${filePath} 失败:`, error);
    throw new Error('数据读取失败');
  }
}

function writeJSON(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  } catch (error) {
    console.error(`写入 ${filePath} 失败:`, error);
    throw new Error('数据保存失败');
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readShops() {
  return readJSON(SHOPS_FILE);
}

function readImages() {
  return readJSON(IMAGES_FILE);
}

function readReviews() {
  return readJSON(REVIEWS_FILE);
}

function writeShops(shops) {
  writeJSON(SHOPS_FILE, shops);
}

function writeImages(images) {
  writeJSON(IMAGES_FILE, images);
}

function writeReviews(reviews) {
  writeJSON(REVIEWS_FILE, reviews);
}

function mergeShops() {
  const shops = readShops();
  const images = readImages();
  const reviews = readReviews();

  return shops.map((shop) => ({
    ...shop,
    images: images[shop.id] || [],
    reviews: reviews.filter((review) => review.shopId === shop.id),
  }));
}

function mergeShopById(id) {
  return mergeShops().find((shop) => shop.id === id) || null;
}

function validateShop(body) {
  const { name, address, hours } = body;
  const errors = [];
  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('店名 name 为必填项');
  }
  if (!address || typeof address !== 'string' || !address.trim()) {
    errors.push('地址 address 为必填项');
  }
  if (!hours || typeof hours !== 'string' || !hours.trim()) {
    errors.push('营业时间 hours 为必填项');
  }
  return errors;
}

function validateReview(body) {
  const { rating, comment } = body;
  const errors = [];
  const ratingNum = Number(rating);
  if (
    Number.isNaN(ratingNum) ||
    ratingNum < 1 ||
    ratingNum > 5 ||
    (ratingNum * 10) % 5 !== 0
  ) {
    errors.push('评分 rating 必须是 1-5 之间的数字，支持 0.5 分档');
  }
  if (!comment || typeof comment !== 'string' || !comment.trim()) {
    errors.push('评论内容 comment 为必填项');
  }
  return errors;
}

function normalizeShopPayload(body) {
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
    : [];
  const images = Array.isArray(body.images)
    ? body.images.filter((url) => typeof url === 'string' && url.trim()).map((url) => url.trim())
    : [];

  return {
    name: String(body.name || '').trim(),
    address: String(body.address || '').trim(),
    hours: String(body.hours || '').trim(),
    tags,
    images,
  };
}

function normalizeReviewPayload(body) {
  return {
    rating: Number(body.rating),
    comment: String(body.comment || '').trim(),
    nickname: String(body.nickname || '').trim(),
  };
}

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 统计
app.get('/api/stats', (req, res) => {
  const shops = mergeShops();
  const totalShops = shops.length;
  const totalReviews = shops.reduce((sum, shop) => sum + shop.reviews.length, 0);
  const avgRating =
    totalReviews > 0
      ? shops.reduce((sum, shop) => sum + shop.reviews.reduce((s, r) => s + r.rating, 0), 0) / totalReviews
      : 0;

  res.json({
    totalShops,
    totalReviews,
    averageRating: Number(avgRating.toFixed(2)),
  });
});

// 列表/搜索/过滤 咖啡店
app.get('/api/shops', (req, res, next) => {
  try {
    let shops = mergeShops();
    const { q, tag, sort, limit = '100', offset = '0' } = req.query;

    if (q && typeof q === 'string') {
      const keyword = q.toLowerCase();
      shops = shops.filter(
        (shop) =>
          shop.name.toLowerCase().includes(keyword) ||
          shop.address.toLowerCase().includes(keyword) ||
          shop.tags.some((t) => t.toLowerCase().includes(keyword))
      );
    }

    if (tag && typeof tag === 'string') {
      const lowerTag = tag.toLowerCase();
      shops = shops.filter((shop) => shop.tags.some((t) => t.toLowerCase().includes(lowerTag)));
    }

    if (sort === 'rating') {
      shops.sort((a, b) => {
        const avgA = a.reviews.length
          ? a.reviews.reduce((s, r) => s + r.rating, 0) / a.reviews.length
          : 0;
        const avgB = b.reviews.length
          ? b.reviews.reduce((s, r) => s + r.rating, 0) / b.reviews.length
          : 0;
        return avgB - avgA;
      });
    } else if (sort === 'name') {
      shops.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    } else if (sort === 'newest') {
      shops.sort((a, b) => {
        const aTime = a.id.startsWith('shop-') ? 0 : Number(a.id.split('-')[1]) || 0;
        const bTime = b.id.startsWith('shop-') ? 0 : Number(b.id.split('-')[1]) || 0;
        return bTime - aTime;
      });
    }

    const total = shops.length;
    const start = Math.max(0, Number(offset) || 0);
    const pageSize = Math.max(1, Math.min(Number(limit) || 20, 100));
    const paginated = shops.slice(start, start + pageSize);

    res.json({
      data: paginated,
      total,
      limit: pageSize,
      offset: start,
    });
  } catch (error) {
    next(error);
  }
});

// 单个咖啡店详情
app.get('/api/shops/:id', (req, res, next) => {
  try {
    const shop = mergeShopById(req.params.id);
    if (!shop) return res.status(404).json({ error: '咖啡店不存在' });
    res.json(shop);
  } catch (error) {
    next(error);
  }
});

// 创建咖啡店
app.post('/api/shops', (req, res, next) => {
  try {
    const errors = validateShop(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: '参数校验失败', details: errors });
    }

    const { name, address, hours, tags, images } = normalizeShopPayload(req.body);
    const shops = readShops();
    const imagesMap = readImages();

    const newShop = {
      id: generateId('shop'),
      name,
      address,
      hours,
      tags,
    };

    shops.unshift(newShop);
    imagesMap[newShop.id] = images;

    writeShops(shops);
    writeImages(imagesMap);

    res.status(201).json(mergeShopById(newShop.id));
  } catch (error) {
    next(error);
  }
});

// 更新咖啡店
app.put('/api/shops/:id', (req, res, next) => {
  try {
    const errors = validateShop(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: '参数校验失败', details: errors });
    }

    const { id } = req.params;
    const { name, address, hours, tags, images } = normalizeShopPayload(req.body);
    const shops = readShops();
    const imagesMap = readImages();

    const index = shops.findIndex((s) => s.id === id);
    if (index === -1) return res.status(404).json({ error: '咖啡店不存在' });

    shops[index] = { ...shops[index], name, address, hours, tags };
    imagesMap[id] = images;

    writeShops(shops);
    writeImages(imagesMap);

    res.json(mergeShopById(id));
  } catch (error) {
    next(error);
  }
});

// 删除咖啡店
app.delete('/api/shops/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const shops = readShops();
    const imagesMap = readImages();
    const reviews = readReviews();

    const nextShops = shops.filter((s) => s.id !== id);
    if (nextShops.length === shops.length) {
      return res.status(404).json({ error: '咖啡店不存在' });
    }

    delete imagesMap[id];
    const nextReviews = reviews.filter((r) => r.shopId !== id);

    writeShops(nextShops);
    writeImages(imagesMap);
    writeReviews(nextReviews);

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// 查询某咖啡店的评价
app.get('/api/shops/:id/reviews', (req, res, next) => {
  try {
    const { id } = req.params;
    const shop = mergeShopById(id);
    if (!shop) return res.status(404).json({ error: '咖啡店不存在' });
    res.json(shop.reviews);
  } catch (error) {
    next(error);
  }
});

// 全部评价（支持按 shopId 过滤）
app.get('/api/reviews', (req, res, next) => {
  try {
    let reviews = readReviews();
    const { shopId, limit = '100', offset = '0' } = req.query;

    if (shopId && typeof shopId === 'string') {
      reviews = reviews.filter((r) => r.shopId === shopId);
    }

    const total = reviews.length;
    const start = Math.max(0, Number(offset) || 0);
    const pageSize = Math.max(1, Math.min(Number(limit) || 20, 100));
    const paginated = reviews.slice(start, start + pageSize);

    res.json({
      data: paginated,
      total,
      limit: pageSize,
      offset: start,
    });
  } catch (error) {
    next(error);
  }
});

// 单条评价详情
app.get('/api/reviews/:id', (req, res, next) => {
  try {
    const review = readReviews().find((r) => r.id === req.params.id);
    if (!review) return res.status(404).json({ error: '评价不存在' });
    res.json(review);
  } catch (error) {
    next(error);
  }
});

// 创建评价（兼容旧路径 /api/shops/:id/reviews）
app.post('/api/shops/:id/reviews', (req, res, next) => {
  try {
    const shopId = req.params.id;
    const shop = readShops().find((s) => s.id === shopId);
    if (!shop) return res.status(404).json({ error: '咖啡店不存在' });

    const errors = validateReview(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: '参数校验失败', details: errors });
    }

    const { rating, comment, nickname } = normalizeReviewPayload(req.body);
    const reviews = readReviews();
    const newReview = {
      id: generateId('r'),
      shopId,
      rating,
      comment,
      nickname,
      date: new Date().toISOString(),
    };

    reviews.unshift(newReview);
    writeReviews(reviews);

    res.status(201).json(newReview);
  } catch (error) {
    next(error);
  }
});

// 更新评价
app.put('/api/reviews/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const reviews = readReviews();
    const index = reviews.findIndex((r) => r.id === id);
    if (index === -1) return res.status(404).json({ error: '评价不存在' });

    const errors = validateReview(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: '参数校验失败', details: errors });
    }

    const { rating, comment, nickname } = normalizeReviewPayload(req.body);
    reviews[index] = {
      ...reviews[index],
      rating,
      comment,
      nickname,
      date: new Date().toISOString(),
    };

    writeReviews(reviews);
    res.json(reviews[index]);
  } catch (error) {
    next(error);
  }
});

// 删除评价（兼容旧路径 /api/shops/:id/reviews/:reviewId）
app.delete('/api/reviews/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const reviews = readReviews();
    const nextReviews = reviews.filter((r) => r.id !== id);
    if (nextReviews.length === reviews.length) {
      return res.status(404).json({ error: '评价不存在' });
    }
    writeReviews(nextReviews);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/shops/:shopId/reviews/:reviewId', (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const reviews = readReviews();
    const nextReviews = reviews.filter((r) => r.id !== reviewId);
    if (nextReviews.length === reviews.length) {
      return res.status(404).json({ error: '评价不存在' });
    }
    writeReviews(nextReviews);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// 全局错误处理
app.use((err, req, res, next) => {
  console.error('API 错误:', err);
  res.status(500).json({ error: err.message || '服务器内部错误' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Data server running at http://localhost:${PORT}`);
});
