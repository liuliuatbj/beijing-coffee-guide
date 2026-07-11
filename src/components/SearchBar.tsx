import { Search } from 'lucide-react';

interface SearchBarProps {
  nameQuery: string;
  setNameQuery: (value: string) => void;
  addressQuery: string;
  setAddressQuery: (value: string) => void;
}

export default function SearchBar({
  nameQuery,
  setNameQuery,
  addressQuery,
  setAddressQuery,
}: SearchBarProps) {
  return (
    <div className="bg-white rounded-[20px] p-4 flex flex-col sm:flex-row gap-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div className="flex-1">
        <label
          htmlFor="name-search"
          className="block text-sm font-semibold text-notion-text mb-1"
        >
          店名
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-notion-muted" />
          <input
            id="name-search"
            type="text"
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            placeholder="搜索咖啡店名称..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-notion-border bg-notion-bg text-sm focus:outline-none focus:ring-2 focus:ring-red-accent/20 focus:border-red-accent transition-colors"
          />
        </div>
      </div>
      <div className="flex-1">
        <label
          htmlFor="address-search"
          className="block text-sm font-semibold text-notion-text mb-1"
        >
          地址 / 区域
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-notion-muted" />
          <input
            id="address-search"
            type="text"
            value={addressQuery}
            onChange={(e) => setAddressQuery(e.target.value)}
            placeholder="如：朝阳、三里屯..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-notion-border bg-notion-bg text-sm focus:outline-none focus:ring-2 focus:ring-red-accent/20 focus:border-red-accent transition-colors"
          />
        </div>
      </div>
    </div>
  );
}
