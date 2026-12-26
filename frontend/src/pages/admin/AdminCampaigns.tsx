import React, { useEffect, useState } from 'react';
import { Plus, Trash2, UploadCloud, Video, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { optimizeMediaUrl } from '../../lib/format';
import { useToast } from '../../contexts/ToastContext';
import type { CampaignBanner } from '../../types';

const PLACEMENTS: Array<{ value: CampaignBanner['placement']; label: string }> = [
  { value: 'hero', label: 'Homepage Hero Banner' },
  { value: 'editorial_pair', label: 'Homepage 2-Col Editorial' },
  { value: 'split_story', label: 'Homepage 50/50 Story' },
  { value: 'split_appointment', label: 'Homepage 50/50 Appointment' },
  { value: 'experience_card', label: 'Homepage 3-Col Experience' },
  { value: 'promo_pill', label: 'Floating Promo Pill' },
];

export const AdminCampaigns: React.FC = () => {
  const toast = useToast();
  const [banners, setBanners] = useState<CampaignBanner[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    placement: 'hero' as CampaignBanner['placement'],
    media_url: '',
    media_public_id: '',
    media_type: 'image' as 'image' | 'video',
    cta_label: 'EXPLORE NOW',
    cta_url: '/collections',
    is_active: true,
    sort_order: 1,
  });

  const load = () => {
    api
      .get<CampaignBanner[]>('/admin/banners/')
      .then((res) => setBanners(res.data))
      .catch((err) => toast.error(getApiErrorMessage(err)));
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'campaigns');
      const res = await api.post<{
        url: string;
        public_id: string;
        media_type: 'image' | 'video';
      }>('/admin/upload/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((prev) => ({
        ...prev,
        media_url: res.data.url,
        media_public_id: res.data.public_id,
        media_type: res.data.media_type,
      }));
      toast.success(`Campaign ${res.data.media_type} uploaded.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/banners/', form);
      toast.success('Campaign banner published.');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleActive = async (b: CampaignBanner) => {
    try {
      const res = await api.patch<CampaignBanner>(`/admin/banners/${b.id}/`, {
        is_active: !b.is_active,
      });
      setBanners((prev) => prev.map((x) => (x.id === b.id ? res.data : x)));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this advertising banner?')) return;
    try {
      await api.delete(`/admin/banners/${id}/`);
      setBanners((prev) => prev.filter((x) => x.id !== id));
      toast.success('Banner deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] font-normal text-black">Ads &amp; Editorial Banners</h1>
          <p className="text-[13px] text-[#666666]">
            Upload promotional photos or campaign videos directly to Cloudinary and control homepage placements.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-luxury-primary gap-2">
          <Plus className="h-4 w-4" />
          New Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {banners.map((b) => (
          <div key={b.id} className="flex flex-col border border-[#E5E5E5] bg-white">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F5F5]">
              {b.media_type === 'video' ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-black text-white">
                  <Video className="h-8 w-8 text-[#81D8D0]" />
                  <span className="mt-1 text-[10px] uppercase tracking-[0.14em]">Campaign Video</span>
                </div>
              ) : (
                <img src={optimizeMediaUrl(b.media_url, 600)} alt={b.title} className="h-full w-full object-cover" />
              )}
              <span className="absolute left-3 top-3 bg-black/80 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-white">
                {PLACEMENTS.find((p) => p.value === b.placement)?.label || b.placement}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-serif text-[20px] text-black">{b.title}</h3>
              <p className="mt-1 line-clamp-2 flex-1 text-[12px] text-[#666666]">{b.subtitle}</p>
              <div className="mt-4 flex items-center justify-between border-t border-[#EFEFEF] pt-3">
                <button
                  type="button"
                  onClick={() => toggleActive(b)}
                  className={`px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${
                    b.is_active ? 'bg-[#81D8D0] text-black' : 'bg-[#EFEFEF] text-[#666666]'
                  }`}
                >
                  {b.is_active ? 'Live' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="p-1 text-[#B81D3A] hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <form onSubmit={handleCreate} className="relative z-10 max-h-[92dvh] w-full max-w-lg space-y-4 overflow-y-auto bg-white p-5 pb-safe shadow-luxury sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-black">Publish Campaign Banner</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <select
              value={form.placement}
              onChange={(e) => setForm({ ...form, placement: e.target.value as CampaignBanner['placement'] })}
              className="input-luxury-box"
            >
              {PLACEMENTS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Headline Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-luxury-box"
            />
            <textarea
              rows={2}
              placeholder="Editorial subtitle"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="input-luxury-box"
            />
            <div className="flex items-center gap-3 border border-dashed border-[#81D8D0] bg-[#F2FBFA] p-4">
              <label className="btn-luxury-primary cursor-pointer gap-2 py-2">
                <UploadCloud className="h-4 w-4" />
                {uploading ? 'Uploading…' : 'Upload Photo / Video'}
                <input type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
              </label>
              <span className="truncate text-[11px] text-[#555555]">
                {form.media_url ? `Ready (${form.media_type})` : 'No file uploaded yet'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="CTA Label"
                value={form.cta_label}
                onChange={(e) => setForm({ ...form, cta_label: e.target.value })}
                className="input-luxury-box"
              />
              <input
                placeholder="CTA URL (/collections)"
                value={form.cta_url}
                onChange={(e) => setForm({ ...form, cta_url: e.target.value })}
                className="input-luxury-box"
              />
            </div>
            <button type="submit" disabled={uploading || !form.media_url} className="btn-luxury-primary w-full">
              Publish Banner
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
