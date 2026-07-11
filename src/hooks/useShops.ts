import { useCallback, useEffect, useState } from 'react';
import { CoffeeShop, Review } from '../data/types';
import { api, ShopSearchParams } from '../api/api';

export function useShops() {
  const [shops, setShops] = useState<CoffeeShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShops = useCallback(async (params?: ShopSearchParams) => {
    try {
      setLoading(true);
      setError(null);
      const result = await api.getShops(params);
      setShops(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  const addShop = useCallback(
    async (shop: Omit<CoffeeShop, 'id' | 'reviews'>) => {
      const newShop = await api.createShop(shop);
      setShops((prev) => [newShop, ...prev]);
      return newShop;
    },
    []
  );

  const updateShop = useCallback(
    async (id: string, updates: Partial<Omit<CoffeeShop, 'id' | 'reviews'>>) => {
      const updatedShop = await api.updateShop(id, updates);
      setShops((prev) => prev.map((shop) => (shop.id === id ? updatedShop : shop)));
      return updatedShop;
    },
    []
  );

  const deleteShop = useCallback(async (id: string) => {
    await api.deleteShop(id);
    setShops((prev) => prev.filter((shop) => shop.id !== id));
  }, []);

  const addReview = useCallback(
    async (shopId: string, review: Omit<Review, 'id' | 'date' | 'shopId'>) => {
      const newReview = await api.createReview(shopId, review);
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === shopId
            ? { ...shop, reviews: [newReview, ...shop.reviews] }
            : shop
        )
      );
      return newReview;
    },
    []
  );

  const deleteReview = useCallback(
    async (shopId: string, reviewId: string) => {
      await api.deleteReview(shopId, reviewId);
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === shopId
            ? { ...shop, reviews: shop.reviews.filter((r) => r.id !== reviewId) }
            : shop
        )
      );
    },
    []
  );

  const updateReview = useCallback(
    async (reviewId: string, review: Partial<Omit<Review, 'id' | 'date' | 'shopId'>>) => {
      const updatedReview = await api.updateReview(reviewId, review);
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === updatedReview.shopId
            ? {
                ...shop,
                reviews: shop.reviews.map((r) => (r.id === reviewId ? updatedReview : r)),
              }
            : shop
        )
      );
      return updatedReview;
    },
    []
  );

  const getShopById = useCallback(
    (id: string) => shops.find((shop) => shop.id === id),
    [shops]
  );

  const searchShops = useCallback(
    (nameQuery: string, addressQuery: string) => {
      const name = nameQuery.trim().toLowerCase();
      const address = addressQuery.trim().toLowerCase();
      return shops.filter((shop) => {
        const nameMatch = !name || shop.name.toLowerCase().includes(name);
        const addressMatch = !address || shop.address.toLowerCase().includes(address);
        return nameMatch && addressMatch;
      });
    },
    [shops]
  );

  return {
    shops,
    loading,
    error,
    refetch: fetchShops,
    addShop,
    updateShop,
    deleteShop,
    addReview,
    deleteReview,
    updateReview,
    getShopById,
    searchShops,
  };
}
