import { CoffeeShop } from './types';
import shops from './shops.json';
import reviews from './reviews.json';
import images from './images.json';

export const fallbackImage = '/images/coffee-1.svg';

export const mockShops: CoffeeShop[] = shops.map((shop) => ({
  ...shop,
  images: images[shop.id as keyof typeof images] || [fallbackImage],
  reviews: reviews.filter((review) => review.shopId === shop.id),
}));
