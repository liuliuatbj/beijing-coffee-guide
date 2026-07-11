import { Review } from '../data/types';
import { formatDate } from '../utils/helpers';
import StarRating from './StarRating';

interface ReviewItemProps {
  review: Review;
}

export default function ReviewItem({ review }: ReviewItemProps) {
  return (
    <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-notion-text text-sm">
            {review.nickname || '匿名咖友'}
          </span>
          <StarRating rating={review.rating} className="scale-90 origin-left" />
        </div>
        <time className="text-xs text-notion-muted">
          {formatDate(review.date)}
        </time>
      </div>
      <p className="text-sm text-gray-700 leading-relaxed">
        {review.comment}
      </p>
    </div>
  );
}
