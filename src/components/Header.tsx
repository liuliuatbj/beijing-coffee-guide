import { Link } from 'react-router-dom';
import { Coffee, Plus, Settings, FileText } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-notion-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-notion-text hover:text-red-accent transition-colors"
        >
          <Coffee className="w-6 h-6 text-red-accent" />
          <span className="text-lg font-bold tracking-tight">北京咖啡店探店手册</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/api-docs"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FileText className="w-4 h-4" />
            API 文档
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Settings className="w-4 h-4" />
            数据管理
          </Link>
          <Link
            to="/add-shop"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-red-accent text-white text-sm font-medium hover:bg-red-accent/90 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            添加新店
          </Link>
        </div>
      </div>
    </header>
  );
}
