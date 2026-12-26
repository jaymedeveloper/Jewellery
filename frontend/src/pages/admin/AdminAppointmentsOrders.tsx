import React, { useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '../../lib/api';
import { formatDate, formatDateTime, formatINR } from '../../lib/format';
import { useToast } from '../../contexts/ToastContext';
import type { AppointmentRecord, OrderRecord } from '../../types';

export const AdminAppointments: React.FC = () => {
  const toast = useToast();
  const [items, setItems] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get<{ results: AppointmentRecord[] }>('/admin/appointments/?page_size=50')
      .then((res) => setItems(res.data.results))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await api.patch<AppointmentRecord>(`/admin/appointments/${id}/`, {
        status,
        is_read: true,
      });
      setItems((prev) => prev.map((x) => (x.id === id ? res.data : x)));
      toast.success('Appointment status updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-[32px] font-normal text-black">Private Appointments</h1>
        <p className="text-[13px] text-[#666666]">
          Manage in-boutique viewings and virtual video consultation bookings.
        </p>
      </div>

      <div className="overflow-x-auto border border-[#E5E5E5] bg-white">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[11px] uppercase tracking-[0.14em] text-[#555555]">
            <tr>
              <th className="px-4 py-3.5">Client</th>
              <th className="px-4 py-3.5">Interest</th>
              <th className="px-4 py-3.5">Store / Mode</th>
              <th className="px-4 py-3.5">Preferred Slot</th>
              <th className="px-4 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFEF]">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#777777]">Loading…</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#777777]">No appointments booked yet.</td>
              </tr>
            ) : (
              items.map((a) => (
                <tr key={a.id} className="hover:bg-[#FAFAFA]">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-black">{a.title} {a.full_name}</p>
                    <p className="text-[12px] text-[#666666]">{a.phone} · {a.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#444444]">
                    <p>{a.category}</p>
                    <p className="text-[11px] text-[#888888]">{a.collection}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#444444]">
                    <p>{a.consultation_type === 'virtual' ? 'Virtual Video' : a.store_name}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#444444]">
                    <p>{formatDate(a.preferred_date)}</p>
                    <p className="text-[11px] text-[#888888]">{a.preferred_slot}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={a.status}
                      onChange={(e) => updateStatus(a.id, e.target.value)}
                      className="border border-[#CCCCCC] bg-white px-2.5 py-1.5 text-[12px]"
                    >
                      <option value="pending">Pending Confirmation</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminOrders: React.FC = () => {
  const toast = useToast();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ results: OrderRecord[] }>('/admin/orders/?page_size=50')
      .then((res) => setOrders(res.data.results))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  const updateOrderStatus = async (id: number, status: string) => {
    try {
      const res = await api.patch<OrderRecord>(`/admin/orders/${id}/`, { status, is_read: true });
      setOrders((prev) => prev.map((x) => (x.id === id ? res.data : x)));
      toast.success('Order updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-[32px] font-normal text-black">Orders &amp; Requests</h1>
        <p className="text-[13px] text-[#666666]">Track order requests, gift wrapping instructions, and insured dispatches.</p>
      </div>

      {loading ? (
        <div className="skeleton h-48" />
      ) : orders.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-white p-12 text-center text-sm text-[#777777]">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="border border-[#81D8D0] bg-white p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#EFEFEF] pb-4 sm:flex-row sm:flex-wrap sm:items-start">
                <div className="min-w-0">
                  <p className="font-mono text-[15px] font-semibold text-black">{o.order_number}</p>
                  <p className="break-words text-[13px] text-[#444444]">
                    {o.customer_name} · {o.customer_phone} · {o.customer_email}
                  </p>
                  <p className="text-[12px] text-[#777777]">
                    {o.address_line}, {o.city}, {o.state} {o.postal_code} · {formatDateTime(o.created_at)}
                  </p>
                </div>
                <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
                  <p className="font-serif text-[22px] text-black sm:text-[24px]">{formatINR(o.total_amount)}</p>
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    className="border border-black bg-[#F2FBFA] px-3 py-1.5 text-[11px] uppercase tracking-[0.1em]"
                  >
                    <option value="pending">Pending Confirmation</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="crafting">Preparing / Crafting</option>
                    <option value="shipped">Insured Dispatch</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-[13px]">
                {o.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-[#333333]">
                    <span>
                      {item.product_name} (Size: {item.size_label}) &times; {item.quantity}
                    </span>
                    <span className="font-medium">{formatINR(item.line_total)}</span>
                  </div>
                ))}
                {o.gift_wrap && (
                  <p className="pt-2 text-[12px] text-[#1C958F]">
                    Signature Blue Box Gift Wrap included
                    {o.gift_message ? ` — “${o.gift_message}”` : ''}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
