import { useState } from 'react';
import { Star, StarHalf } from 'lucide-react';
import { cn } from '../utils/helpers';

interface StarRatingProps {
  rating: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  className?: string;
}

export default function StarRating({
  rating,
  interactive = false,
  onRate,
  className,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const displayRating = hoverRating ?? rating;

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((index) => {
        const full = displayRating >= index;
        const half = !full && displayRating >= index - 0.5;

        if (interactive) {
          return (
            <button
              key={index}
              type="button"
              onMouseEnter={() => setHoverRating(index)}
              onMouseLeave={() => setHoverRating(null)}
              onClick={() => onRate?.(index)}
              className="focus:outline-none p-0.5"
            >
              <Star
                className={cn(
                  'w-5 h-5 transition-colors',
                  displayRating >= index
                    ? 'text-red-accent fill-current'
                    : 'text-gray-300'
                )}
              />
            </button>
          );
        }

        return (
          <span key={index} className="block">
            {half ? (
              <StarHalf className="w-5 h-5 text-red-accent fill-current" />
            ) : full ? (
              <Star className="w-5 h-5 text-red-accent fill-current" />
            ) : (
              <Star className="w-5 h-5 text-gray-300" />
            )}
          </span>
        );
      })}
    </div>
  );
}
