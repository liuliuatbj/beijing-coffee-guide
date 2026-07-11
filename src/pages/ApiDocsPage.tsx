import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Server } from 'lucide-react';
import { api, Stats } from '../api/api';

interface EndpointDoc {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  params?: { name: string; type: string; required: boolean; description: string }[];
  body?: object;
  response: object;
}

const endpoints: EndpointDoc[] = [
  {
    method: 'GET',
    path: '/api/health',
    description: '健康检查，确认后端服务是否正常运行。',
    response: { status: 'ok', timestamp: '2026-07-11T15:29:31.347Z' },
  },
  {
    method: 'GET',
    path: '/api/stats',
    description: '统计当前系统中的咖啡店总数、评价总数与平均评分。',
    response: { totalShops: 20, totalReviews: 46, averageRating: 4.39 },
  },
  {
    method: 'GET',
    path: '/api/shops',
    description: '查询咖啡店列表，支持关键词搜索、标签过滤、排序与分页。',
    params: [
      { name: 'q', type: 'string', required: false, description: '按店名/地址/标签关键词搜索' },
      { name: 'tag', type: 'string', required: false, description: '按标签过滤' },
      { name: 'sort', type: 'rating | name | newest', required: false, description: '排序方式：评分、名称、最新' },
      { name: 'limit', type: 'number', required: false, description: '每页数量，默认 20，最大 100' },
      { name: 'offset', type: 'number', required: false, description: '偏移量，默认 0' },
    ],
    response: {
      data: [
        {
          id: 'shop-1',
          name: '南锣鼓巷咖啡小馆',
          address: '北京市东城区南锣鼓巷 12 号',
          hours: '09:00 - 21:00',
          tags: ['手冲', '安静', '复古'],
          images: ['https://example.com/1.jpg'],
          reviews: [{ id: 'r1-1', shopId: 'shop-1', rating: 5, comment: '...', nickname: '小北', date: '2024-10-15' }],
        },
      ],
      total: 20,
      limit: 20,
      offset: 0,
    },
  },
  {
    method: 'GET',
    path: '/api/shops/:id',
    description: '查询单个咖啡店详情，包含图片与全部评价。',
    response: {
      id: 'shop-1',
      name: '南锣鼓巷咖啡小馆',
      address: '北京市东城区南锣鼓巷 12 号',
      hours: '09:00 - 21:00',
      tags: ['手冲', '安静', '复古'],
      images: ['https://example.com/1.jpg'],
      reviews: [],
    },
  },
  {
    method: 'POST',
    path: '/api/shops',
    description: '新增一家咖啡店。',
    body: {
      name: '新店名称',
      address: '北京市xx区xx路xx号',
      hours: '09:00 - 21:00',
      tags: ['手冲', '安静'],
      images: ['https://example.com/1.jpg'],
    },
    response: {
      id: 'shop-1234567890',
      name: '新店名称',
      address: '北京市xx区xx路xx号',
      hours: '09:00 - 21:00',
      tags: ['手冲', '安静'],
      images: ['https://example.com/1.jpg'],
      reviews: [],
    },
  },
  {
    method: 'PUT',
    path: '/api/shops/:id',
    description: '更新咖啡店信息。',
    body: {
      name: '更新后的店名',
      address: '更新后的地址',
      hours: '08:00 - 22:00',
      tags: ['手冲', '网红'],
      images: ['https://example.com/2.jpg'],
    },
    response: {
      id: 'shop-1',
      name: '更新后的店名',
      address: '更新后的地址',
      hours: '08:00 - 22:00',
      tags: ['手冲', '网红'],
      images: ['https://example.com/2.jpg'],
      reviews: [],
    },
  },
  {
    method: 'DELETE',
    path: '/api/shops/:id',
    description: '删除咖啡店，同时级联删除其图片映射与所有评价。',
    response: { success: true },
  },
  {
    method: 'GET',
    path: '/api/shops/:id/reviews',
    description: '查询某家咖啡店的全部评价。',
    response: [
      { id: 'r1-1', shopId: 'shop-1', rating: 5, comment: '咖啡很棒', nickname: '小北', date: '2024-10-15' },
    ],
  },
  {
    method: 'GET',
    path: '/api/reviews',
    description: '查询全部评价，支持按咖啡店过滤与分页。',
    params: [
      { name: 'shopId', type: 'string', required: false, description: '按咖啡店 ID 过滤' },
      { name: 'limit', type: 'number', required: false, description: '每页数量' },
      { name: 'offset', type: 'number', required: false, description: '偏移量' },
    ],
    response: {
      data: [{ id: 'r1-1', shopId: 'shop-1', rating: 5, comment: '咖啡很棒', nickname: '小北', date: '2024-10-15' }],
      total: 46,
      limit: 20,
      offset: 0,
    },
  },
  {
    method: 'GET',
    path: '/api/reviews/:id',
    description: '查询单条评价详情。',
    response: { id: 'r1-1', shopId: 'shop-1', rating: 5, comment: '咖啡很棒', nickname: '小北', date: '2024-10-15' },
  },
  {
    method: 'POST',
    path: '/api/shops/:id/reviews',
    description: '为指定咖啡店添加评价。',
    body: {
      rating: 5,
      comment: '咖啡很棒，环境安静。',
      nickname: '咖啡爱好者',
    },
    response: {
      id: 'r-1234567890',
      shopId: 'shop-1',
      rating: 5,
      comment: '咖啡很棒，环境安静。',
      nickname: '咖啡爱好者',
      date: '2026-07-11T15:29:31.347Z',
    },
  },
  {
    method: 'PUT',
    path: '/api/reviews/:id',
    description: '更新评价内容。',
    body: {
      rating: 4,
      comment: '更新后的评论内容',
      nickname: '新昵称',
    },
    response: {
      id: 'r1-1',
      shopId: 'shop-1',
      rating: 4,
      comment: '更新后的评论内容',
      nickname: '新昵称',
      date: '2026-07-11T15:29:31.347Z',
    },
  },
  {
    method: 'DELETE',
    path: '/api/reviews/:id',
    description: '删除单条评价。',
    response: { success: true },
  },
  {
    method: 'DELETE',
    path: '/api/shops/:id/reviews/:reviewId',
    description: '兼容旧路径删除评价。',
    response: { success: true },
  },
];

const methodColors: Record<string, string> = {
  GET: 'bg-emerald-100 text-emerald-700',
  POST: 'bg-blue-100 text-blue-700',
  PUT: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-rose-100 text-rose-700',
};

export default function ApiDocsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [health, setHealth] = useState<boolean | null>(null);

  useEffect(() => {
    api.stats().then(setStats).catch(() => setStats(null));
    api.health()
      .then(() => setHealth(true))
      .catch(() => setHealth(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-notion-muted hover:text-red-accent transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </Link>

      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-notion-text flex items-center gap-2">
          <Server className="w-7 h-7 text-red-accent" />
          API 使用文档
        </h1>
        <p className="text-notion-muted text-sm">
          北京咖啡店探店手册后端接口说明，所有接口前缀为 http://localhost:3001/api。
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[20px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-notion-muted">咖啡店总数</p>
          <p className="text-2xl font-bold text-notion-text">{stats?.totalShops ?? '-'}</p>
        </div>
        <div className="bg-white rounded-[20px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <p className="text-sm text-notion-muted">评价总数</p>
          <p className="text-2xl font-bold text-notion-text">{stats?.totalReviews ?? '-'}</p>
        </div>
        <div className="bg-white rounded-[20px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] flex items-center justify-between">
          <div>
            <p className="text-sm text-notion-muted">后端状态</p>
            <p className="text-2xl font-bold text-notion-text">
              {health === true ? '正常' : health === false ? '异常' : '检测中'}
            </p>
          </div>
          {health === true && <CheckCircle className="w-7 h-7 text-emerald-500" />}
        </div>
      </div>

      <div className="space-y-4">
        {endpoints.map((endpoint) => (
          <div
            key={endpoint.path + endpoint.method}
            className="bg-white rounded-[20px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-bold tracking-wide ${methodColors[endpoint.method]}`}
              >
                {endpoint.method}
              </span>
              <code className="text-sm sm:text-base font-mono text-notion-text bg-notion-bg px-3 py-1 rounded-lg">
                {endpoint.path}
              </code>
            </div>
            <p className="text-sm text-notion-muted">{endpoint.description}</p>

            {endpoint.params && endpoint.params.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-notion-text mb-2">查询参数</h3>
                <div className="overflow-x-auto rounded-xl border border-notion-border">
                  <table className="w-full text-sm">
                    <thead className="bg-notion-bg">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold">参数</th>
                        <th className="text-left px-3 py-2 font-semibold">类型</th>
                        <th className="text-left px-3 py-2 font-semibold">必填</th>
                        <th className="text-left px-3 py-2 font-semibold">说明</th>
                      </tr>
                    </thead>
                    <tbody>
                      {endpoint.params.map((param) => (
                        <tr key={param.name} className="border-t border-notion-border">
                          <td className="px-3 py-2 font-mono text-notion-text">{param.name}</td>
                          <td className="px-3 py-2 text-notion-muted">{param.type}</td>
                          <td className="px-3 py-2 text-notion-muted">{param.required ? '是' : '否'}</td>
                          <td className="px-3 py-2 text-notion-muted">{param.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {endpoint.body && (
              <div>
                <h3 className="text-sm font-semibold text-notion-text mb-2">请求体</h3>
                <pre className="bg-notion-bg rounded-xl p-4 overflow-x-auto text-xs font-mono text-notion-text">
                  {JSON.stringify(endpoint.body, null, 2)}
                </pre>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-notion-text mb-2">响应示例</h3>
              <pre className="bg-notion-bg rounded-xl p-4 overflow-x-auto text-xs font-mono text-notion-text">
                {JSON.stringify(endpoint.response, null, 2)}
              </pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
