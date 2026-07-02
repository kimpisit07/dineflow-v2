import { Routes, Route, Navigate } from 'react-router-dom';

// Customer (ฝั่งลูกค้า)
import LandingPage from './pages/customer/LandingPage.jsx';
import MenuPage from './pages/customer/MenuPage.jsx';
import OrderStatusPage from './pages/customer/OrderStatusPage.jsx';

// Admin (ฝั่งหลังบ้าน)
import LoginPage from './pages/admin/LoginPage.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import DashboardPage from './pages/admin/DashboardPage.jsx';
import OrdersPage from './pages/admin/OrdersPage.jsx';
import BillsPage from './pages/admin/BillsPage.jsx';
import MenuManagePage from './pages/admin/MenuManagePage.jsx';
import CategoryManagePage from './pages/admin/CategoryManagePage.jsx';

import ProtectedRoute from './components/common/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      {/* ───── ฝั่งลูกค้า ───── */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/order/:id" element={<OrderStatusPage />} />

      {/* ───── ฝั่งแอดมิน ───── */}
      <Route path="/admin/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="bills" element={<BillsPage />} />
        <Route path="menu" element={<MenuManagePage />} />
        <Route path="categories" element={<CategoryManagePage />} />
      </Route>

      {/* เส้นทางที่ไม่มี → กลับหน้าแรก */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
