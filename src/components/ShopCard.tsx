import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { CoffeeShop } from '../data/types';
import { fallbackImage } from '../data/seedData';
import { calculateAverageRating } from '../utils/helpers';
import StarRating from './StarRating';

interface ShopCardProps {
  shop: CoffeeShop;
}

export default function ShopCard({ shop }: ShopCardProps) {
  const rating = calculateAverageRating(shop.reviews);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = fallbackImage;
  };

  return (
    <Link to={`/shop/${shop.id}`} className="group block">
      <article className="bg-white rounded-[20px] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-all duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] hover:-translate-y-1">
        <div className="aspect-[4/3] overflow-hidden bg-gray-50 flex items-center justify-center">
          <img
            src={shop.images[0]}
            alt={shop.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={handleImageError}
          />
        </div>
        <div className="p-4">
          <h3 className="text-base font-semibold text-gray-900 mb-1 line-clamp-1">
            {shop.name}
          </h3>
          <div className="flex items-center gap-2 mb-2">
            <StarRating rating={rating} className="scale-90 origin-left" />
            <span className="text-sm font-bold text-red-accent">
              {rating.toFixed(1)}
            </span>
          </div>
          <p className="text-sm text-gray-500 flex items-start gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span className="line-clamp-1">{shop.address}</span>
          </p>
        </div>
      </article>
    </Link>
  );
}
