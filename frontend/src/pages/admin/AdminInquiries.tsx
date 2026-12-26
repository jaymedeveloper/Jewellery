import React, { useCallback, useEffect, useState } from 'react';
import { Download, Mail, Phone, Search, Trash2, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { useToast } from '../../contexts/ToastContext';
import type { InquiryRecord } from '../../types';

export const AdminInquiries: React.FC = () => {
  const toast = useToast();
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [notes, setNotes] = useState('');
  const [statusValue, setStatusValue] = useState<InquiryRecord['status']>('new');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page_size: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get<{ results: InquiryRecord[] }>(`/admin/inquiries/?${params.toString()}`);
      setInquiries(res.data.results);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = async (inq: InquiryRecord) => {
    setSelected(inq);
    setNotes(inq.admin_notes || '');
    setStatusValue(inq.status);
    if (!inq.is_read) {
      try {
        await api.patch(`/admin/inquiries/${inq.id}/`, { is_read: true });
        setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, is_read: true } : x)));
      } catch {
        // non-blocking
      }
    }
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      const res = await api.patch<InquiryRecord>(`/admin/inquiries/${selected.id}/`, {
        status: statusValue,
        admin_notes: notes,
        is_read: true,
      });
      setSelected(res.data);
      setInquiries((prev) => prev.map((x) => (x.id === res.data.id ? res.data : x)));
      toast.success('Inquiry updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    try {
      await api.delete(`/admin/inquiries/${id}/`);
      setSelected(null);
      setInquiries((prev) => prev.filter((x) => x.id !== id));
      toast.success('Inquiry deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await api.get('/admin/inquiries/export/', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'inquiries.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] font-normal text-black">Customer Inquiries</h1>
          <p className="text-[13px] text-[#666666]">
            Every product question, bridal lead, bespoke request, and advertising inquiry lands here immediately.
          </p>
        </div>
        <button type="button" onClick={handleExportCSV} className="btn-luxury-outline gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#888888]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, or message..."
            className="input-luxury-box pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-luxury-box w-48"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="contacted">Contacted</option>
          <option value="resolved">Resolved</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Split Inbox View */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border border-[#E5E5E5] bg-white lg:col-span-7">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#777777]">Loading inquiries…</div>
          ) : inquiries.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#777777]">No inquiries match your filters.</div>
          ) : (
            <div className="divide-y divide-[#EFEFEF]">
              {inquiries.map((inq) => (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => openDetail(inq)}
                  className={`block w-full px-5 py-4 text-left transition hover:bg-[#F7FBFB] ${
                    selected?.id === inq.id ? 'border-l-4 border-l-[#81D8D0] bg-[#F2FBFA]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex items-center gap-2 text-[14px] font-medium text-black">
                      {!inq.is_read && <span className="h-2 w-2 rounded-full bg-[#1C958F]" />}
                      {inq.full_name}
                    </p>
                    <span className="bg-black px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-white">
                      {inq.status_label}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#1C958F]">
                    {inq.inquiry_type_label}
                    {inq.product_name ? ` · ${inq.product_name}` : ''}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[13px] text-[#555555]">{inq.message}</p>
                  <p className="mt-1.5 text-[11px] text-[#888888]">{formatDateTime(inq.created_at)}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="hidden lg:col-span-5 lg:block">
          {!selected ? (
            <div className="border border-dashed border-[#CCCCCC] bg-white p-12 text-center text-sm text-[#777777]">
              Select an inquiry on the left to view full details, contact the client, and update status.
            </div>
          ) : (
            <div className="sticky top-24 space-y-5 border border-[#81D8D0] bg-white p-6">
              <div className="flex items-start justify-between gap-2 border-b border-[#EFEFEF] pb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#1C958F]">
                    {selected.inquiry_type_label}
                  </p>
                  <h2 className="mt-1 font-serif text-[26px] text-black">{selected.full_name}</h2>
                  <p className="text-[11px] text-[#888888]">{formatDateTime(selected.created_at)}</p>
                </div>
                <button type="button" onClick={() => setSelected(null)} className="text-[#777777] hover:text-black">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-2 text-[13px]">
                <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-black hover:text-[#1C958F]">
                  <Mail className="h-4 w-4" />
                  {selected.email}
                </a>
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-black hover:text-[#1C958F]">
                    <Phone className="h-4 w-4" />
                    {selected.phone}
                  </a>
                )}
                {selected.product_name && (
                  <p className="border-l-2 border-[#81D8D0] pl-3 text-[12px] text-[#444444]">
                    Creation: <strong>{selected.product_name}</strong> ({selected.product_sku})
                  </p>
                )}
              </div>

              <div className="bg-[#FAFAFA] p-4 text-[13px] leading-relaxed text-[#333333]">
                {selected.message}
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">Status</label>
                <select
                  value={statusValue}
                  onChange={(e) => setStatusValue(e.target.value as InquiryRecord['status'])}
                  className="input-luxury-box mt-1"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="contacted">Contacted</option>
                  <option value="resolved">Resolved</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  Internal Advisor Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-luxury-box mt-1"
                  placeholder="Log follow-up details, quoted price, WhatsApp sent..."
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={handleSave} className="btn-luxury-primary flex-1">
                  Save Update
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="border border-[#B81D3A] px-3 text-[#B81D3A] hover:bg-red-50"
                  aria-label="Delete inquiry"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile Full-Height Inquiry Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex justify-end lg:hidden">
          <div className="fixed inset-0 bg-black/45" onClick={() => setSelected(null)} />
          <div className="relative z-10 flex h-[100dvh] w-full max-w-md flex-col overflow-y-auto bg-white p-5 pb-safe shadow-drawer animate-slide-in-right">
            <div className="flex items-start justify-between gap-2 border-b border-[#EFEFEF] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#1C958F]">
                  {selected.inquiry_type_label}
                </p>
                <h2 className="mt-1 font-serif text-[24px] text-black">{selected.full_name}</h2>
                <p className="text-[11px] text-[#888888]">{formatDateTime(selected.created_at)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-9 w-9 items-center justify-center text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-5">
              <div className="space-y-2 text-[13px]">
                <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-black">
                  <Mail className="h-4 w-4" />
                  <span className="break-all">{selected.email}</span>
                </a>
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-black">
                    <Phone className="h-4 w-4" />
                    {selected.phone}
                  </a>
                )}
                {selected.product_name && (
                  <p className="border-l-2 border-[#81D8D0] pl-3 text-[12px] text-[#444444]">
                    Creation: <strong>{selected.product_name}</strong>
                  </p>
                )}
              </div>

              <div className="bg-[#FAFAFA] p-4 text-[13px] leading-relaxed text-[#333333]">
                {selected.message}
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">Status</label>
                <select
                  value={statusValue}
                  onChange={(e) => setStatusValue(e.target.value as InquiryRecord['status'])}
                  className="input-luxury-box mt-1"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="contacted">Contacted</option>
                  <option value="resolved">Resolved</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  Internal Advisor Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-luxury-box mt-1"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3 border-t border-[#EFEFEF] pt-4">
              <button type="button" onClick={handleSave} className="btn-luxury-primary flex-1">
                Save Update
              </button>
              <button
                type="button"
                onClick={() => handleDelete(selected.id)}
                className="border border-[#B81D3A] px-3.5 text-[#B81D3A]"
                aria-label="Delete inquiry"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
