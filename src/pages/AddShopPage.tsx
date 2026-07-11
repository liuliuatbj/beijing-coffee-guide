import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useShops } from '../hooks/useShops';

export default function AddShopPage() {
  const navigate = useNavigate();
  const { addShop } = useShops();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');
  const [images, setImages] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !address.trim() || !hours.trim()) {
      setError('请填写店名、地址和营业时间');
      return;
    }

    const imageList = images
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const tagList = tags
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      setSubmitting(true);
      await addShop({
        name: name.trim(),
        address: address.trim(),
        hours: hours.trim(),
        images: imageList,
        tags: tagList,
      });
      navigate('/');
    } catch {
      setError('提交失败，请检查后端服务是否运行');
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-notion-border bg-notion-bg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-accent/20 focus:border-red-accent transition-colors';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-notion-muted hover:text-red-accent transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </Link>

      <h1 className="text-2xl font-bold text-notion-text">添加新店</h1>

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
            店名
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="例如：南锣鼓巷咖啡小馆"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            地址
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputClass}
            placeholder="例如：北京市东城区南锣鼓巷 12 号"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            营业时间
          </label>
          <input
            type="text"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className={inputClass}
            placeholder="例如：09:00 - 21:00"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            相册图片 URL
          </label>
          <textarea
            value={images}
            onChange={(e) => setImages(e.target.value)}
            rows={3}
            className={inputClass}
            placeholder="多张图片请用英文逗号分隔"
          />
          <p className="text-xs text-notion-muted mt-1">
            每张图片 URL 用英文逗号分隔，首张图片将作为封面；留空则使用默认 SVG
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-notion-text mb-1">
            标签
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className={inputClass}
            placeholder="例如：手冲, 安静, 复古"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-full bg-red-accent text-white text-sm font-medium hover:bg-red-accent/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? '提交中...' : '提交'}
          </button>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-full border border-notion-border text-sm font-medium text-notion-text hover:bg-notion-bg transition-colors"
          >
            取消
          </Link>
        </div>
      </form>
    </div>
  );
}
