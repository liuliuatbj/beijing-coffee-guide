import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useShops } from '../hooks/useShops';
import StarRating from '../components/StarRating';

export default function AddReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { loading, getShopById, addReview } = useShops();
  const shop = id ? getShopById(id) : undefined;

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  if (loading) {
    return <div className="py-20 text-center text-notion-muted">加载中...</div>;
  }

  if (!shop) {
    return <div className="py-20 text-center text-notion-muted">未找到该咖啡店</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (rating < 1 || rating > 5) {
      setError('请选择评分');
      return;
    }

    if (!comment.trim()) {
      setError('请填写评论内容');
      return;
    }

    addReview(shop.id, {
      rating,
      comment: comment.trim(),
      nickname: nickname.trim() || undefined,
    });

    navigate(`/shop/${shop.id}`);
  };

  const inputClass =
    'w-full rounded-xl border border-notion-border bg-notion-bg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-accent/20 focus:border-red-accent transition-colors';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        to={`/shop/${shop.id}`}
        className="inline-flex items-center gap-1 text-sm text-notion-muted hover:text-red-accent transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回 {shop.name}
      </Link>

      <h1 className="text-2xl font-bold text-notion-text">
        为 {shop.name} 添加评价
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[20px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] space-y-5"
      >
        {error && (
          <div className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            评分
          </label>
          <StarRating rating={rating} interactive onRate={setRating} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            评论
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={5}
            className={inputClass}
            placeholder="分享你的探店体验..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            昵称（可选）
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className={inputClass}
            placeholder="匿名咖友"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-red-accent text-white text-sm font-medium hover:bg-red-accent/90 transition-colors shadow-sm"
          >
            提交评价
          </button>
          <Link
            to={`/shop/${shop.id}`}
            className="px-5 py-2.5 rounded-full border border-notion-border text-sm font-medium text-notion-text hover:bg-notion-bg transition-colors"
          >
            取消
          </Link>
        </div>
      </form>
    </div>
  );
}
