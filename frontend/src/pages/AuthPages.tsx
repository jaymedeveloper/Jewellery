import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Package, ShieldCheck } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { formatDate, formatINR } from '../lib/format';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import type { OrderRecord, ProductListItem } from '../types';

export const LoginPage: React.FC = () => {
  const { login, register, isAuthenticated, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/account', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      toast.success(`Welcome, ${user.first_name || 'Guest'}.`);
      navigate(user.is_staff ? '/admin' : '/account');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-20">
        <div className="border border-[#E5E5E5] p-6 sm:p-8 md:p-10">
          <p className="text-center text-[10px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">
            Client Portal
          </p>
          <h1 className="mt-2 text-center font-serif text-[34px] font-normal text-black">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  placeholder="First Name *"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  className="input-luxury-line"
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  className="input-luxury-line"
                />
              </div>
            )}
            <input
              required
              type="email"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-luxury-line"
            />
            <input
              required
              type="password"
              placeholder="Password *"
              minLength={mode === 'register' ? 8 : 1}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-luxury-line"
            />
            <button type="submit" disabled={submitting} className="btn-luxury-primary w-full">
              {submitting ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Register'}
            </button>
          </form>

          <p className="mt-6 text-center text-[12px] text-[#666666]">
            {mode === 'login' ? (
              <>
                New client?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="border-b border-black text-black"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="border-b border-black text-black"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Account' }]} />
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    api.get<OrderRecord[]>('/my-orders/').then((r) => setOrders(r.data)).catch(() => {});
  }, [isAuthenticated, navigate]);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1100px] px-6 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#1C958F]">My Account</p>
            <h1 className="mt-1 font-serif text-[36px] text-black">
              Welcome, {user?.full_name}
            </h1>
            <p className="text-sm text-[#666666]">{user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Link to="/admin" className="btn-luxury-tiffany flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                Open Admin Dashboard
              </Link>
            )}
            <Link to="/wishlist" className="btn-luxury-outline flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Wishlist
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn-luxury-soft flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>

        <h2 className="mt-10 flex items-center gap-2 font-serif text-2xl text-black">
          <Package className="h-5 w-5" />
          Order History
        </h2>
        {orders.length === 0 ? (
          <div className="mt-4 border border-[#E5E5E5] p-10 text-center text-sm text-[#666666]">
            You haven&apos;t placed any orders yet.{' '}
            <Link to="/collections" className="underline text-black">
              Explore our collections
            </Link>
            .
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="border border-[#81D8D0] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-medium text-black">{o.order_number}</p>
                    <p className="text-xs text-[#666666]">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-black">{formatINR(o.total_amount)}</p>
                    <span className="inline-block bg-[#F2FBFA] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#0F6F6B]">
                      {o.status_label}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />
    </div>
  );
};

export const WishlistPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<Array<{ id: number; product: ProductListItem }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    api
      .get<Array<{ id: number; product: ProductListItem }>>('/wishlist/')
      .then((res) => setItems(res.data))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1280px] px-6 py-14">
        <h1 className="mb-10 text-center font-serif text-[38px] font-normal text-black">
          My Wishlist
        </h1>
        {!isAuthenticated ? (
          <div className="border border-[#81D8D0] p-16 text-center">
            <p className="text-sm text-[#555555]">Sign in to view and manage your saved pieces.</p>
            <Link to="/login" className="btn-luxury-primary mt-6">
              Sign In
            </Link>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton aspect-square" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="border border-[#E5E5E5] p-16 text-center">
            <p className="text-sm text-[#555555]">Your wishlist is currently empty.</p>
            <Link to="/collections" className="btn-luxury-primary mt-6">
              Explore Jewellery
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {items.map((w) => (
              <ProductCard
                key={w.id}
                product={w.product}
                onWishlistChange={(pid, kept) => {
                  if (!kept) setItems((prev) => prev.filter((x) => x.product.id !== pid));
                }}
              />
            ))}
          </div>
        )}
      </div>
      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
    </div>
  );
};

export const NotFoundPage: React.FC = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center bg-white px-6 text-center">
    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">404</p>
    <h1 className="mt-2 font-serif text-5xl font-normal text-black">Page Not Found</h1>
    <p className="mt-3 max-w-md text-sm text-[#666666]">
      The creation or page you are looking for could not be located.
    </p>
    <Link to="/" className="btn-luxury-primary mt-8">
      Return Home
    </Link>
  </div>
);
