import React, { useEffect, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { useBrand } from '../../contexts/BrandContext';
import { useToast } from '../../contexts/ToastContext';
import type { BrandSettings } from '../../types';

export const AdminSettings: React.FC = () => {
  const { setBrandDirect } = useBrand();
  const toast = useToast();

  const [form, setForm] = useState<BrandSettings | null>(null);
  const [subscribers, setSubscribers] = useState<Array<{ id: number; email: string; created_at: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    api.get<BrandSettings>('/admin/brand/').then((res) => setForm(res.data));
    api.get<Array<{ id: number; email: string; created_at: string }>>('/admin/newsletter/').then((res) => setSubscribers(res.data));
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !form) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'brand');
      const res = await api.post<{ url: string }>('/admin/upload/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm({ ...form, logo_url: res.data.url });
      toast.success('Logo uploaded.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await api.patch<BrandSettings>('/admin/brand/', form);
      setForm(res.data);
      setBrandDirect(res.data);
      toast.success('Brand settings saved & applied live!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="skeleton h-96" />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-[32px] font-normal text-black">Brand &amp; Settings</h1>
        <p className="text-[13px] text-[#666666]">
          Replace &ldquo;Your Name&rdquo; with your final jewellery brand name, upload your logo, or customize the accent color anytime.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 border border-[#E5E5E5] bg-white p-5 sm:p-6 md:p-8">
        <h2 className="font-serif text-[22px] text-black">Identity &amp; Theme</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">Brand Name</label>
            <input
              value={form.brand_name}
              onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              className="input-luxury-box mt-1"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">Signature Accent Color</label>
            <div className="mt-1 flex gap-2">
              <input
                type="color"
                value={form.accent_color}
                onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                className="h-[42px] w-14 border border-[#CCCCCC] p-1"
              />
              <input
                value={form.accent_color}
                onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                className="input-luxury-box flex-1 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border border-dashed border-[#81D8D0] bg-[#F2FBFA] p-4">
          {form.logo_url && <img src={form.logo_url} alt="Logo" className="h-10 w-auto object-contain" />}
          <label className="btn-luxury-outline cursor-pointer gap-2 py-2">
            <UploadCloud className="h-4 w-4" />
            {uploadingLogo ? 'Uploading…' : 'Upload Brand Logo'}
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
          {form.logo_url && (
            <button
              type="button"
              onClick={() => setForm({ ...form, logo_url: '' })}
              className="text-[12px] underline text-[#666666]"
            >
              Revert to Text Wordmark
            </button>
          )}
        </div>

        <h2 className="pt-2 font-serif text-[22px] text-black">Top Announcement Bar</h2>
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={form.announcement_enabled}
            onChange={(e) => setForm({ ...form, announcement_enabled: e.target.checked })}
            className="h-4 w-4 accent-black"
          />
          Show announcement bar at top of site
        </label>
        <input
          value={form.announcement_text}
          onChange={(e) => setForm({ ...form, announcement_text: e.target.value })}
          className="input-luxury-box"
          placeholder="Announcement message..."
        />

        <h2 className="pt-2 font-serif text-[22px] text-black">Concierge Contact Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            value={form.support_email}
            onChange={(e) => setForm({ ...form, support_email: e.target.value })}
            className="input-luxury-box"
            placeholder="Support Email"
          />
          <input
            value={form.support_phone}
            onChange={(e) => setForm({ ...form, support_phone: e.target.value })}
            className="input-luxury-box"
            placeholder="Phone"
          />
          <input
            value={form.whatsapp_number}
            onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
            className="input-luxury-box"
            placeholder="WhatsApp (+91...)"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-luxury-primary">
          {saving ? 'Saving…' : 'Save Brand Settings'}
        </button>
      </form>

      {/* Newsletter Audience */}
      <section className="border border-[#E5E5E5] bg-white p-6">
        <h2 className="font-serif text-[22px] text-black">
          Newsletter Subscribers ({subscribers.length})
        </h2>
        <div className="mt-4 divide-y divide-[#EFEFEF] text-[13px]">
          {subscribers.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-2.5">
              <span>{s.email}</span>
              <span className="text-[11px] text-[#888888]">{formatDate(s.created_at)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
