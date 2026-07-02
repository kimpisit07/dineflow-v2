import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../../context/AuthContext.jsx';
import Logo from '../../components/common/Logo.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      toast.success('เข้าสู่ระบบสำเร็จ');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // เติมบัญชีทดลองให้อัตโนมัติ
  const fillDemo = () =>
    setForm({ email: 'admin@dineflow.com', password: '123456' });

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-stone-100 to-brand-50 px-5">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center">
          <Logo size="lg" />
        </Link>

        <div className="card p-8">
          <h1 className="text-2xl font-bold text-ink-900">เข้าสู่ระบบร้าน</h1>
          <p className="mt-1 text-sm text-ink-500">จัดการเมนูและออเดอร์ของร้านคุณ</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">อีเมล</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="admin@dineflow.com"
                  className="input pl-11"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">รหัสผ่าน</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
                <input
                  id="password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••"
                  className="input pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                  aria-label={showPass ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          {/* กล่องบัญชีทดลอง */}
          <div className="mt-6 rounded-xl border border-dashed border-brand-200 bg-brand-50/50 p-4">
            <p className="text-sm font-medium text-ink-700">🔑 บัญชีทดลอง (Demo)</p>
            <p className="mt-1 text-sm text-ink-500">
              admin@dineflow.com / 123456
            </p>
            <button onClick={fillDemo} className="btn-ghost mt-2 text-sm text-brand-600">
              กรอกให้อัตโนมัติ →
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-ink-400">
          <Link to="/" className="hover:text-brand-600">← กลับหน้าแรก</Link>
        </p>
      </div>
    </div>
  );
}
