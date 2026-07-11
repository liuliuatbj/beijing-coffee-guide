const base = 'http://localhost:3001/api';

class TestRunner {
  constructor() {
    this.passed = 0;
    this.failed = 0;
    this.tests = [];
  }

  test(name, fn) {
    this.tests.push({ name, fn });
  }

  async request(url, options = {}) {
    const res = await fetch(`${base}${url}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    return { status: res.status, data };
  }

  assert(condition, message) {
    if (condition) {
      this.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.failed++;
      console.log(`  ❌ ${message}`);
    }
  }

  async run() {
    console.log(`开始 API 自动化测试（目标：${base}）\n`);
    for (const { name, fn } of this.tests) {
      console.log(`▶ ${name}`);
      try {
        await fn(this);
      } catch (err) {
        this.failed++;
        console.log(`  ❌ 测试执行异常: ${err.message}`);
      }
    }
    console.log(`\n测试结果：通过 ${this.passed} 项，失败 ${this.failed} 项`);
    if (this.failed > 0) process.exit(1);
  }
}

const runner = new TestRunner();
let testShopId = null;
let testReviewId = null;
let initialTotalShops = 20;

// 0. 测试前清理：删除非种子咖啡店
runner.test('测试环境清理', async (t) => {
  const all = await t.request('/shops?limit=1000');
  const seedIds = new Set(Array.from({ length: 20 }, (_, i) => `shop-${i + 1}`));
  const toDelete = all.data.data.filter((shop) => !seedIds.has(shop.id));

  for (const shop of toDelete) {
    await t.request(`/shops/${shop.id}`, { method: 'DELETE' });
  }

  const after = await t.request('/stats');
  initialTotalShops = after.data.totalShops;
  t.assert(after.status === 200 && after.data.totalShops === 20, `清理后咖啡店总数：${after.data.totalShops}`);
});
runner.test('健康检查', async (t) => {
  const res = await t.request('/health');
  t.assert(res.status === 200 && res.data.status === 'ok', 'GET /api/health 返回状态正常');
});

// 2. 统计
runner.test('数据统计', async (t) => {
  const res = await t.request('/stats');
  t.assert(res.status === 200 && typeof res.data.totalShops === 'number', 'GET /api/stats 返回统计信息');
  t.assert(res.data.totalShops >= 20, `当前咖啡店数量：${res.data.totalShops}`);
});

// 3. 咖啡店列表与分页
runner.test('咖啡店列表与分页', async (t) => {
  const res = await t.request('/shops?limit=5');
  t.assert(res.status === 200, 'GET /api/shops 返回 200');
  t.assert(Array.isArray(res.data.data), '响应包含 data 数组');
  t.assert(res.data.data.length === 5, `limit=5 返回 5 条（实际 ${res.data.data.length}）`);
  t.assert(res.data.total >= 20, `total >= 20（实际 ${res.data.total}）`);
  t.assert(res.data.limit === 5, 'limit 字段正确');
  t.assert(res.data.offset === 0, 'offset 字段正确');
});

// 4. 搜索与过滤
runner.test('搜索与过滤', async (t) => {
  const q = await t.request('/shops?q=胡同');
  t.assert(q.status === 200 && q.data.data.length > 0, 'q=胡同 返回结果');

  const tag = await t.request('/shops?tag=手冲');
  t.assert(tag.status === 200 && tag.data.data.length > 0, 'tag=手冲 返回结果');

  const sort = await t.request('/shops?sort=rating&limit=3');
  t.assert(sort.status === 200 && sort.data.data.length === 3, 'sort=rating 正常排序');
});

// 5. 咖啡店 CRUD
runner.test('咖啡店 CRUD', async (t) => {
  const create = await t.request('/shops', {
    method: 'POST',
    body: JSON.stringify({
      name: '自动化测试咖啡馆',
      address: '北京市测试区自动化路 1 号',
      hours: '09:00 - 21:00',
      tags: ['自动化', '测试'],
      images: ['https://example.com/auto-test.jpg'],
    }),
  });
  t.assert(create.status === 201 && create.data.name === '自动化测试咖啡馆', 'POST /api/shops 创建成功');
  testShopId = create.data.id;

  const detail = await t.request(`/shops/${testShopId}`);
  t.assert(detail.status === 200 && detail.data.id === testShopId, 'GET /api/shops/:id 查询详情');
  t.assert(detail.data.images.length === 1, '详情包含图片数据');

  const update = await t.request(`/shops/${testShopId}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: '自动化测试咖啡馆（已更新）',
      address: '北京市测试区自动化路 2 号',
      hours: '08:00 - 22:00',
      tags: ['自动化', '更新'],
      images: ['https://example.com/updated.jpg'],
    }),
  });
  t.assert(update.status === 200 && update.data.name === '自动化测试咖啡馆（已更新）', 'PUT /api/shops/:id 更新成功');
});

// 6. 评价 CRUD
runner.test('评价 CRUD', async (t) => {
  const create = await t.request(`/shops/${testShopId}/reviews`, {
    method: 'POST',
    body: JSON.stringify({
      rating: 5,
      comment: '自动化测试评论：体验很好！',
      nickname: 'AutoTester',
    }),
  });
  t.assert(create.status === 201 && create.data.rating === 5, 'POST /api/shops/:id/reviews 创建评价');
  testReviewId = create.data.id;

  const shopReviews = await t.request(`/shops/${testShopId}/reviews`);
  t.assert(shopReviews.status === 200 && shopReviews.data.length === 1, 'GET /api/shops/:id/reviews 查询评价');

  const reviewDetail = await t.request(`/reviews/${testReviewId}`);
  t.assert(reviewDetail.status === 200 && reviewDetail.data.id === testReviewId, 'GET /api/reviews/:id 查询单条评价');

  const allReviews = await t.request(`/reviews?shopId=${testShopId}`);
  t.assert(allReviews.status === 200 && allReviews.data.data.length === 1, 'GET /api/reviews?shopId= 过滤评价');

  const update = await t.request(`/reviews/${testReviewId}`, {
    method: 'PUT',
    body: JSON.stringify({
      rating: 4,
      comment: '自动化测试评论：已更新内容',
      nickname: 'AutoTester',
    }),
  });
  t.assert(update.status === 200 && update.data.rating === 4, 'PUT /api/reviews/:id 更新评价');

  const compatDelete = await t.request(`/shops/${testShopId}/reviews/${testReviewId}`, { method: 'DELETE' });
  t.assert(compatDelete.status === 200 && compatDelete.data.success === true, 'DELETE /api/shops/:id/reviews/:reviewId 删除评价（兼容路径）');
});

// 7. 删除咖啡店与级联清理
runner.test('删除咖啡店与级联清理', async (t) => {
  const deleteShop = await t.request(`/shops/${testShopId}`, { method: 'DELETE' });
  t.assert(deleteShop.status === 200 && deleteShop.data.success === true, 'DELETE /api/shops/:id 删除咖啡店');

  const after = await t.request('/shops?limit=100');
  t.assert(after.status === 200 && after.data.total === initialTotalShops, `删除后咖啡店总数恢复为 ${initialTotalShops}`);

  const notFound = await t.request(`/shops/${testShopId}`);
  t.assert(notFound.status === 404, '删除后查询返回 404');
});

// 8. 错误处理
runner.test('错误处理', async (t) => {
  const invalid = await t.request('/shops', {
    method: 'POST',
    body: JSON.stringify({ name: '', address: '', hours: '' }),
  });
  t.assert(invalid.status === 400, '缺少必填字段返回 400');

  const notFound = await t.request('/shops/non-existent-id');
  t.assert(notFound.status === 404, '不存在的 ID 返回 404');

  const unknown = await t.request('/unknown-endpoint');
  t.assert(unknown.status === 404, '未知接口返回 404');
});

runner.run().catch((err) => {
  console.error('测试框架异常:', err);
  process.exit(1);
});
