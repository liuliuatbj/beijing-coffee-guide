import { useState } from 'react';
import { useShops } from '../hooks/useShops';
import SearchBar from '../components/SearchBar';
import ShopCard from '../components/ShopCard';

export default function HomePage() {
  const { loading, searchShops } = useShops();
  const [nameQuery, setNameQuery] = useState('');
  const [addressQuery, setAddressQuery] = useState('');
  const results = searchShops(nameQuery, addressQuery);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-notion-text">
          发现北京好咖啡
        </h1>
        <p className="text-notion-muted text-sm">
          收录 {results.length} 家咖啡店，探店笔记实时搜索。
        </p>
      </div>

      <SearchBar
        nameQuery={nameQuery}
        setNameQuery={setNameQuery}
        addressQuery={addressQuery}
        setAddressQuery={setAddressQuery}
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="bg-white rounded-[20px] h-72 animate-pulse shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
            />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <p className="text-notion-muted">没有找到匹配的咖啡店</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      )}
    </div>
  );
}
