import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  Gem,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';
import { BrandLogo } from '../../components/BrandLogo';

interface BadgeCounts {
  unread_inquiries: number;
  pending_appointments: number;
  pending_orders: number;
}

export const AdminLayout: React.FC = () => {
  const { user, loading, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badges, setBadges] = useState<BadgeCounts>({
    unread_inquiries: 0,
    pending_appointments: 0,
    pending_orders: 0,
  });

  useEffect(() => {
    if (!loading && (!isAuthenticated || !isAdmin)) {
      navigate('/login', { replace: true });
    }
  }, [loading, isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    api
      .get<{ kpis: BadgeCounts }>('/admin/stats/')
      .then((res) => setBadges(res.data.kpis))
      .catch(() => {});
  }, [isAdmin]);

  if (loading || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#81D8D0] border-t-black" />
          <p className="text-xs uppercase tracking-[0.16em] text-[#666666]">Verifying Access…</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Jewellery Catalog', icon: Gem },
    { to: '/admin/inquiries', label: 'Inquiries', icon: MessageSquareText, badge: badges.unread_inquiries },
    { to: '/admin/appointments', label: 'Appointments', icon: Calendar, badge: badges.pending_appointments },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: badges.pending_orders },
    { to: '/admin/campaigns', label: 'Ads & Banners', icon: Megaphone },
    { to: '/admin/settings', label: 'Brand & Settings', icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-black text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-6">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo compact light />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="text-white/70 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <p className="px-6 pt-5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#81D8D0]">
        Admin Console
      </p>

      <nav className="mt-3 flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 text-[13px] transition ${
                  isActive
                    ? 'bg-[#81D8D0] font-medium text-black'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 stroke-[1.6]" />
                {item.label}
              </span>
              {item.badge && item.badge > 0 ? (
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-black">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 px-2 text-xs text-white/60">
          <p className="truncate font-medium text-white">{user?.full_name}</p>
          <p className="truncate">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/"
            className="flex flex-1 items-center justify-center gap-1.5 border border-white/20 px-3 py-2 text-[11px] uppercase tracking-[0.1em] text-white/80 transition hover:border-[#81D8D0] hover:text-[#81D8D0]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Storefront
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            aria-label="Sign out"
            className="flex items-center justify-center border border-white/20 px-3 py-2 text-white/80 transition hover:border-red-400 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F7F7]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-3 border-b border-[#E5E5E5] bg-white px-4 sm:h-[64px] md:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center text-black lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate text-[11px] uppercase tracking-[0.14em] text-[#666666] sm:text-[12px] sm:tracking-[0.16em]">
              <span className="hidden sm:inline">Maison </span>Admin Portal
            </span>
          </div>
          <Link
            to="/admin/inquiries"
            className="flex shrink-0 items-center gap-1.5 border border-[#81D8D0] bg-[#F2FBFA] px-2.5 py-1.5 text-[10px] font-medium text-black transition hover:bg-[#81D8D0] sm:gap-2 sm:px-3 sm:text-[11px]"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span>{badges.unread_inquiries}</span>
            <span className="hidden sm:inline">Unread Inquiries</span>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
