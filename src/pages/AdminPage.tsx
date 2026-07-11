import { useState } from 'react';
import { useShops } from '../hooks/useShops';
import { CoffeeShop } from '../data/types';
import { fallbackImage } from '../data/seedData';
import { Search, Pencil, Trash2, Plus, X, MapPin, Clock, Image as ImageIcon } from 'lucide-react';

const emptyShop: Omit<CoffeeShop, 'id' | 'reviews'> = {
  name: '',
  address: '',
  hours: '',
  tags: [],
  images: [],
};

export default function AdminPage() {
  const { shops, loading, addShop, updateShop, deleteShop } = useShops();
  const [query, setQuery] = useState('');
  const [editingShop, setEditingShop] = useState<CoffeeShop | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(emptyShop);
  const [formError, setFormError] = useState('');

  const filteredShops = shops.filter(
    (shop) =>
      shop.name.toLowerCase().includes(query.toLowerCase()) ||
      shop.address.toLowerCase().includes(query.toLowerCase())
  );

  const resetForm = () => {
    setForm(emptyShop);
    setFormError('');
    setIsAdding(false);
    setEditingShop(null);
  };

  const handleEdit = (shop: CoffeeShop) => {
    setEditingShop(shop);
    setForm({
      name: shop.name,
      address: shop.address,
      hours: shop.hours,
      tags: [...shop.tags],
      images: [...shop.images],
    });
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这家咖啡店吗？此操作不可恢复。')) {
      deleteShop(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.address.trim() || !form.hours.trim()) {
      setFormError('请填写店名、地址和营业时间');
      return;
    }

    const imageList = form.images
      .join(',')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (imageList.length === 0) {
      imageList.push(fallbackImage);
    }

    const tagList = form.tags
      .join(',')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      hours: form.hours.trim(),
      tags: tagList,
      images: imageList,
    };

    if (editingShop) {
      updateShop(editingShop.id, payload);
    } else {
      addShop(payload);
    }

    resetForm();
  };

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-accent/20 focus:border-red-accent transition-colors';

  if (loading) {
    return <div className="py-20 text-center text-gray-400">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">数据管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            共 {shops.length} 家咖啡店，可在此增删改查
          </p>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-red-accent text-white text-sm font-medium hover:bg-red-accent/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加咖啡店
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white rounded-[20px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              {editingShop ? '编辑咖啡店' : '添加咖啡店'}
            </h2>
            <button
              onClick={resetForm}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">店名</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                  placeholder="例如：南锣鼓巷咖啡小馆"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">营业时间</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={form.hours}
                    onChange={(e) => setForm({ ...form, hours: e.target.value })}
                    className={`${inputClass} pl-9`}
                    placeholder="例如：09:00 - 21:00"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-1">地址</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className={`${inputClass} pl-9`}
                  placeholder="例如：北京市东城区南锣鼓巷 12 号"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-1">标签</label>
              <input
                type="text"
                value={form.tags.join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                  })
                }
                className={inputClass}
                placeholder="手冲, 安静, 复古（用英文逗号分隔）"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-1">图片 URL</label>
              <div className="relative">
                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={form.images.join(', ')}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      images: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                    })
                  }
                  className={`${inputClass} pl-9`}
                  placeholder="https://example.com/1.jpg, https://example.com/2.jpg"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">多张图片用英文逗号分隔，留空则使用默认 SVG 兜底图</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-red-accent text-white text-sm font-medium hover:bg-red-accent/90 transition-colors"
              >
                {editingShop ? '保存修改' : '添加'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索店名或地址..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-red-accent/20 focus:border-red-accent"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-3 font-semibold text-gray-900">店名</th>
                <th className="text-left py-3 px-3 font-semibold text-gray-900">地址</th>
                <th className="text-left py-3 px-3 font-semibold text-gray-900">营业时间</th>
                <th className="text-left py-3 px-3 font-semibold text-gray-900">标签</th>
                <th className="text-right py-3 px-3 font-semibold text-gray-900">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredShops.map((shop) => (
                <tr key={shop.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-3 font-medium text-gray-900">{shop.name}</td>
                  <td className="py-3 px-3 text-gray-500 max-w-xs truncate">{shop.address}</td>
                  <td className="py-3 px-3 text-gray-500">{shop.hours}</td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {shop.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-red-accent/10 text-xs text-red-accent"
                        >
                          {tag}
                        </span>
                      ))}
                      {shop.tags.length > 3 && (
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-500">
                          +{shop.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(shop)}
                        className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                        title="编辑"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(shop.id)}
                        className="p-2 rounded-full hover:bg-red-50 text-gray-500 hover:text-red-accent transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredShops.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              没有找到匹配的咖啡店
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
