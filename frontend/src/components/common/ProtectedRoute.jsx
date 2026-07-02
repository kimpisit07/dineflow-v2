import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Spinner from './Spinner.jsx';

/**
 * ป้องกันหน้า admin ไม่ให้เข้าถ้ายังไม่ล็อกอิน
 * ถ้ายังไม่ล็อกอิน → เด้งไปหน้า /admin/login (จำหน้าเดิมไว้เพื่อพากลับมาหลังล็อกอิน)
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
