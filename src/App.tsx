import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import ShopDetailPage from './pages/ShopDetailPage';
import AddShopPage from './pages/AddShopPage';
import AddReviewPage from './pages/AddReviewPage';
import AdminPage from './pages/AdminPage';
import ApiDocsPage from './pages/ApiDocsPage';

export default function App() {
  return (
    <div className="min-h-screen bg-notion-bg text-notion-text">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop/:id" element={<ShopDetailPage />} />
          <Route path="/add-shop" element={<AddShopPage />} />
          <Route path="/shop/:id/add-review" element={<AddReviewPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/api-docs" element={<ApiDocsPage />} />
        </Routes>
      </main>
    </div>
  );
}
