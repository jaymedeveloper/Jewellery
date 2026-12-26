import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Cloud,
  Database,
  Gem,
  Mail,
  MessageSquareText,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { formatDateTime, formatINR } from '../../lib/format';
import type { AppointmentRecord, InquiryRecord, OrderRecord } from '../../types';

interface StatsPayload {
  kpis: {
    total_revenue: number;
    total_orders: number;
    pending_orders: number;
    new_inquiries: number;
    unread_inquiries: number;
    total_inquiries: number;
    pending_appointments: number;
    total_appointments: number;
    total_products: number;
    active_products: number;
    low_stock_products: number;
    newsletter_subscribers: number;
    active_campaigns: number;
  };
  infrastructure: {
    database: string;
    media_storage: string;
    cloudinary_configured: boolean;
    neondb_configured: boolean;
  };
  recent_inquiries: InquiryRecord[];
  recent_appointments: AppointmentRecord[];
  recent_orders: OrderRecord[];
  top_viewed_products: Array<{ id: number; name: string; sku: string; view_count: number; price: number }>;
}

export const AdminOverview: React.FC = () => {
  const [data, setData] = useState<StatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<StatsPayload>('/admin/stats/')
      .then((res) => setData(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-28" />
          ))}
        </div>
        <div className="skeleton h-72" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="border border-[#B81D3A] bg-white p-6 text-sm text-[#B81D3A]">
        {error || 'Failed to load dashboard overview.'}
      </div>
    );
  }

  const k = data.kpis;
  const infra = data.infrastructure;

  const cards = [
    { label: 'Total Order Value', value: formatINR(k.total_revenue), sub: `${k.total_orders} total orders`, icon: TrendingUp, accent: true },
    { label: 'New Inquiries', value: k.new_inquiries, sub: `${k.unread_inquiries} unread · ${k.total_inquiries} total`, icon: MessageSquareText, to: '/admin/inquiries' },
    { label: 'Pending Appointments', value: k.pending_appointments, sub: `${k.total_appointments} total bookings`, icon: Calendar, to: '/admin/appointments' },
    { label: 'Active Creations', value: k.active_products, sub: `${k.low_stock_products} low stock`, icon: Gem, to: '/admin/products' },
    { label: 'Pending Orders', value: k.pending_orders, sub: 'Awaiting confirmation', icon: ShoppingBag, to: '/admin/orders' },
    { label: 'Newsletter Audience', value: k.newsletter_subscribers, sub: 'Opted-in subscribers', icon: Mail, to: '/admin/settings' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] font-normal text-black">Dashboard Overview</h1>
          <p className="text-[13px] text-[#666666]">
            Monitor inquiries, consultations, orders, advertising banners, and inventory in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] ${
              infra.neondb_configured
                ? 'border-[#1C958F] bg-[#F2FBFA] text-[#0F6F6B]'
                : 'border-amber-400 bg-amber-50 text-amber-800'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            DB: {infra.database}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] ${
              infra.cloudinary_configured
                ? 'border-[#1C958F] bg-[#F2FBFA] text-[#0F6F6B]'
                : 'border-amber-400 bg-amber-50 text-amber-800'
            }`}
          >
            <Cloud className="h-3.5 w-3.5" />
            Media: {infra.media_storage}
          </span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          const inner = (
            <div
              className={`flex h-full flex-col justify-between border p-4 transition sm:p-6 ${
                c.accent
                  ? 'border-black bg-black text-white'
                  : 'border-[#E5E5E5] bg-white text-black hover:border-[#81D8D0]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] uppercase tracking-[0.14em] sm:text-[11px] ${c.accent ? 'text-[#81D8D0]' : 'text-[#666666]'}`}>
                  {c.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${c.accent ? 'text-[#81D8D0]' : 'text-[#1C958F]'}`} />
              </div>
              <p className="mt-3 font-serif text-[28px] font-normal leading-none sm:mt-4 sm:text-[34px]">{c.value}</p>
              <p className={`mt-2 text-[11px] sm:text-[12px] ${c.accent ? 'text-white/70' : 'text-[#777777]'}`}>{c.sub}</p>
            </div>
          );
          return c.to ? (
            <Link key={c.label} to={c.to}>
              {inner}
            </Link>
          ) : (
            <div key={c.label}>{inner}</div>
          );
        })}
      </div>

      {/* Infrastructure Notice when running local fallbacks */}
      {(!infra.neondb_configured || !infra.cloudinary_configured) && (
        <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-4 text-[13px] text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Production Connections Ready:</strong> Add your <code>DATABASE_URL</code> (NeonDB)
            and <code>CLOUDINARY_*</code> credentials inside <code>backend/.env</code> to activate
            cloud PostgreSQL and cloud photo/video storage instantly.
          </div>
        </div>
      )}

      {/* Recent Inquiries + Recent Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="border border-[#E5E5E5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-[22px] text-black">Recent Inquiries</h2>
            <Link to="/admin/inquiries" className="text-[11px] uppercase tracking-[0.14em] text-[#1C958F] hover:underline">
              View All &rsaquo;
            </Link>
          </div>
          {data.recent_inquiries.length === 0 ? (
            <p className="text-sm text-[#777777]">No inquiries yet.</p>
          ) : (
            <div className="divide-y divide-[#EFEFEF]">
              {data.recent_inquiries.map((inq) => (
                <div key={inq.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-[14px] font-medium text-black">
                      {!inq.is_read && <span className="h-2 w-2 rounded-full bg-[#81D8D0]" />}
                      {inq.full_name}
                    </p>
                    <span className="bg-[#F2FBFA] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#0F6F6B]">
                      {inq.status_label}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[12px] text-[#555555]">{inq.message}</p>
                  <p className="mt-1 text-[11px] text-[#888888]">
                    {inq.inquiry_type_label} · {formatDateTime(inq.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="border border-[#E5E5E5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-[22px] text-black">Recent Orders</h2>
            <Link to="/admin/orders" className="text-[11px] uppercase tracking-[0.14em] text-[#1C958F] hover:underline">
              View All &rsaquo;
            </Link>
          </div>
          {data.recent_orders.length === 0 ? (
            <p className="text-sm text-[#777777]">No orders yet.</p>
          ) : (
            <div className="divide-y divide-[#EFEFEF]">
              {data.recent_orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <p className="font-mono text-[13px] font-medium text-black">{o.order_number}</p>
                    <p className="text-[12px] text-[#666666]">
                      {o.customer_name} · {o.city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[14px] font-medium text-black">{formatINR(o.total_amount)}</p>
                    <span className="text-[10px] uppercase tracking-[0.12em] text-[#1C958F]">
                      {o.status_label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
