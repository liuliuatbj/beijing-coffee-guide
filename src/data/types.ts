export interface Review {
  id: string;
  shopId?: string;
  rating: number;
  comment: string;
  nickname?: string;
  date: string;
}

export interface CoffeeShop {
  id: string;
  name: string;
  address: string;
  images: string[];
  hours: string;
  tags: string[];
  reviews: Review[];
}
