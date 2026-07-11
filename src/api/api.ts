import { CoffeeShop, Review } from '../data/types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export interface PaginationMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface PaginatedShops {
  data: CoffeeShop[];
  total: number;
  limit: number;
  offset: number;
}

export interface PaginatedReviews {
  data: Review[];
  total: number;
  limit: number;
  offset: number;
}

export interface Stats {
  totalShops: number;
  totalReviews: number;
  averageRating: number;
}

export interface ShopSearchParams {
  q?: string;
  tag?: string;
  sort?: 'rating' | 'name' | 'newest';
  limit?: number;
  offset?: number;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  const contentLength = response.headers.get('content-length');
  if (contentLength === '0' || response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function buildQuery(params: Record<string, string | number | undefined | boolean>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      search.append(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const api = {
  // 健康检查
  health: () => request<{ status: string; timestamp: string }>('/health'),

  // 统计
  stats: () => request<Stats>('/stats'),

  // 咖啡店列表（支持搜索、过滤、排序、分页）
  getShops: (params: ShopSearchParams = {}) =>
    request<PaginatedShops>(`/shops${buildQuery(params as Record<string, string | number | undefined>)}`),

  // 单个咖啡店详情
  getShop: (id: string) => request<CoffeeShop>(`/shops/${id}`),

  // 创建咖啡店
  createShop: (shop: Omit<CoffeeShop, 'id' | 'reviews'>) =>
    request<CoffeeShop>('/shops', {
      method: 'POST',
      body: JSON.stringify(shop),
    }),

  // 更新咖啡店
  updateShop: (id: string, shop: Partial<Omit<CoffeeShop, 'id' | 'reviews'>>) =>
    request<CoffeeShop>(`/shops/${id}`, {
      method: 'PUT',
      body: JSON.stringify(shop),
    }),

  // 删除咖啡店
  deleteShop: (id: string) =>
    request<void>(`/shops/${id}`, {
      method: 'DELETE',
    }),

  // 查询某咖啡店的全部评价
  getShopReviews: (shopId: string) => request<Review[]>(`/shops/${shopId}/reviews`),

  // 全部评价（支持按 shopId 过滤）
  getReviews: (params: { shopId?: string; limit?: number; offset?: number } = {}) =>
    request<PaginatedReviews>(`/reviews${buildQuery(params as Record<string, string | number | undefined>)}`),

  // 单条评价详情
  getReview: (id: string) => request<Review>(`/reviews/${id}`),

  // 创建评价
  createReview: (shopId: string, review: Omit<Review, 'id' | 'date' | 'shopId'>) =>
    request<Review>(`/shops/${shopId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(review),
    }),

  // 更新评价
  updateReview: (id: string, review: Partial<Omit<Review, 'id' | 'date' | 'shopId'>>) =>
    request<Review>(`/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(review),
    }),

  // 删除评价（新路径）
  deleteReviewById: (id: string) =>
    request<void>(`/reviews/${id}`, {
      method: 'DELETE',
    }),

  // 删除评价（兼容旧路径）
  deleteReview: (shopId: string, reviewId: string) =>
    request<void>(`/shops/${shopId}/reviews/${reviewId}`, {
      method: 'DELETE',
    }),
};
