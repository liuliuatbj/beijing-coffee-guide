import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, Tag, ArrowLeft, Plus } from 'lucide-react';
import { useShops } from '../hooks/useShops';
import { calculateAverageRating } from '../utils/helpers';
import ImageGallery from '../components/ImageGallery';
import StarRating from '../components/StarRating';
import ReviewItem from '../components/ReviewItem';

export default function ShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { loading, getShopById } = useShops();
  const shop = id ? getShopById(id) : undefined;

  if (loading) {
    return <div className="py-20 text-center text-notion-muted">加载中...</div>;
  }

  if (!shop) {
    return <div className="py-20 text-center text-notion-muted">未找到该咖啡店</div>;
  }

  const rating = calculateAverageRating(shop.reviews);

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-notion-muted hover:text-red-accent transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ImageGallery images={shop.images} alt={shop.name} />

        <div className="space-y-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-notion-text mb-2">
              {shop.name}
            </h1>
            <div className="flex items-center gap-2">
              <StarRating rating={rating} />
              <span className="text-sm font-bold text-red-accent">
                {rating.toFixed(1)}
              </span>
              <span className="text-sm text-notion-muted">
                （{shop.reviews.length} 条评价）
              </span>
            </div>
          </div>

          <div className="bg-white rounded-[20px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] space-y-3 text-sm">
            <p className="flex items-start gap-2 text-notion-text">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-red-accent" />
              <span className="font-medium">{shop.address}</span>
            </p>
            <p className="flex items-start gap-2 text-notion-text">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-notion-muted" />
              {shop.hours}
            </p>
            <div className="flex items-start gap-2 flex-wrap">
              <Tag className="w-4 h-4 shrink-0 mt-0.5 text-notion-muted" />
              {shop.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-red-accent/10 text-xs font-medium text-red-accent"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <Link
            to={`/shop/${shop.id}/add-review`}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-red-accent text-white text-sm font-medium hover:bg-red-accent/90 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            添加评价
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-[20px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
        <h2 className="text-lg font-bold text-notion-text mb-4">探店评价</h2>
        {shop.reviews.length === 0 ? (
          <p className="text-notion-muted text-sm">
            暂无评价，快来成为第一个评价的人吧。
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shop.reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
