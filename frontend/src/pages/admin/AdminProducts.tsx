import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, UploadCloud, Video, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { formatINR, optimizeMediaUrl } from '../../lib/format';
import { useBrand } from '../../contexts/BrandContext';
import { useToast } from '../../contexts/ToastContext';
import type { ProductDetail, ProductListItem, ProductMedia, ProductVariant } from '../../types';

const EMPTY_FORM = {
  sku: '',
  name: '',
  category: '',
  collection: '',
  price: '',
  metal_type: 'Rose Gold',
  stone_type: 'Diamond',
  diamond_carat: '',
  metal_weight_grams: '',
  country_of_origin: 'India',
  bis_hallmark: 'BIS 750 (18K) Hallmarked',
  short_description: '',
  description: '',
  gender: 'women',
  stock_quantity: '5',
  is_featured: false,
  is_new_arrival: true,
  is_bestseller: false,
  is_inquiry_only: false,
  is_active: true,
};

export const AdminProducts: React.FC = () => {
  const { categories, collections } = useBrand();
  const toast = useToast();

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [media, setMedia] = useState<ProductMedia[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([
    { size_label: 'OS', stock_quantity: 5, is_available: true },
  ]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page_size: '50' });
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get<{ results: ProductListItem[] }>(`/admin/products/?${params.toString()}`);
      setProducts(res.data.results);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.id ? String(categories[0].id) : '',
    });
    setMedia([]);
    setVariants([{ size_label: 'OS', stock_quantity: 5, is_available: true }]);
    setDrawerOpen(true);
  };

  const openEdit = async (id: number) => {
    try {
      const res = await api.get<ProductDetail>(`/admin/products/${id}/`);
      const p = res.data;
      setEditingId(p.id);
      setForm({
        sku: p.sku,
        name: p.name,
        category: String(p.category),
        collection: p.collection ? String(p.collection) : '',
        price: String(p.price),
        metal_type: p.metal_type,
        stone_type: p.stone_type,
        diamond_carat: p.diamond_carat ?? '',
        metal_weight_grams: p.metal_weight_grams ?? '',
        country_of_origin: p.country_of_origin,
        bis_hallmark: p.bis_hallmark,
        short_description: p.short_description,
        description: p.description,
        gender: p.gender,
        stock_quantity: String(p.stock_quantity),
        is_featured: p.is_featured,
        is_new_arrival: p.is_new_arrival,
        is_bestseller: p.is_bestseller,
        is_inquiry_only: p.is_inquiry_only,
        is_active: p.is_active,
      });
      setMedia(p.media || []);
      setVariants(p.variants?.length ? p.variants : [{ size_label: 'OS', stock_quantity: p.stock_quantity, is_available: true }]);
      setDrawerOpen(true);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', 'products');
        const res = await api.post<{
          url: string;
          public_id: string;
          media_type: 'image' | 'video';
          provider: string;
        }>('/admin/upload/', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setMedia((prev) => [
          ...prev,
          {
            url: res.data.url,
            public_id: res.data.public_id,
            media_type: res.data.media_type,
            alt_text: form.name || file.name,
            is_primary: prev.length === 0 && res.data.media_type === 'image',
          },
        ]);
        toast.success(`Uploaded ${res.data.media_type} via ${res.data.provider}.`);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        category: Number(form.category),
        collection: form.collection ? Number(form.collection) : null,
        price: Number(form.price),
        diamond_carat: form.diamond_carat ? Number(form.diamond_carat) : null,
        metal_weight_grams: form.metal_weight_grams ? Number(form.metal_weight_grams) : null,
        stock_quantity: Number(form.stock_quantity || 0),
        variants: variants.filter((v) => v.size_label.trim()),
        media: media.map((m, idx) => ({ ...m, is_primary: m.is_primary ?? idx === 0 })),
      };
      if (editingId) {
        await api.patch(`/admin/products/${editingId}/`, payload);
        toast.success('Product updated successfully.');
      } else {
        await api.post('/admin/products/', payload);
        toast.success('New creation added to catalog.');
      }
      setDrawerOpen(false);
      loadProducts();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"? This will also remove its cloud media.`)) return;
    try {
      await api.delete(`/admin/products/${id}/`);
      toast.success('Product removed.');
      loadProducts();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] font-normal text-black">Jewellery Catalog</h1>
          <p className="text-[13px] text-[#666666]">
            Manage creations, upload high-res photos &amp; videos to Cloudinary, sizes, and BIS hallmark info.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-luxury-primary gap-2">
          <Plus className="h-4 w-4" />
          Add Creation
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#888888]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or SKU..."
          className="input-luxury-box pl-10"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[#E5E5E5] bg-white">
        <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
          <thead className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[11px] uppercase tracking-[0.14em] text-[#555555]">
            <tr>
              <th className="px-4 py-3.5">Creation</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Metal / Stone</th>
              <th className="px-4 py-3.5">Price</th>
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFEF]">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[#777777]">
                  Loading catalog…
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAFA]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={optimizeMediaUrl(p.primary_image, 120)}
                        alt={p.name}
                        className="h-12 w-12 shrink-0 object-cover bg-[#F5F5F5]"
                      />
                      <div>
                        <p className="font-medium text-black">{p.name}</p>
                        <p className="font-mono text-[11px] text-[#888888]">
                          {p.sku} {p.has_video && '· Video'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#555555]">{p.category_name}</td>
                  <td className="px-4 py-3 text-[#555555]">
                    {p.metal_type} · {p.stone_type}
                  </td>
                  <td className="px-4 py-3 font-medium text-black">
                    {p.is_inquiry_only ? 'On Request' : formatINR(p.price)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={p.stock_quantity <= 2 ? 'font-medium text-[#B81D3A]' : 'text-[#333333]'}>
                      {p.stock_quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                        p.is_active ? 'bg-[#F2FBFA] text-[#0F6F6B]' : 'bg-[#F3F3F3] text-[#777777]'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(p.id)}
                      className="mr-2 p-1.5 text-black hover:bg-[#F2FBFA]"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="p-1.5 text-[#B81D3A] hover:bg-red-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="fixed inset-0 bg-black/45" onClick={() => setDrawerOpen(false)} />
          <form
            onSubmit={handleSave}
            className="relative z-10 flex h-[100dvh] w-full max-w-2xl flex-col bg-white shadow-drawer animate-slide-in-right"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 sm:px-7 sm:py-5">
              <h2 className="font-serif text-[23px] text-black sm:text-[26px]">
                {editingId ? 'Edit Creation' : 'Add New Creation'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {/* Cloudinary Photo & Video Uploader */}
              <div className="border border-dashed border-[#81D8D0] bg-[#F2FBFA] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-black">
                      Photos &amp; Videos (Cloudinary)
                    </p>
                    <p className="text-[11px] text-[#555555]">
                      JPG, PNG, WebP (up to 15 MB) or MP4, WebM, MOV (up to 50 MB).
                    </p>
                  </div>
                  <label className="btn-luxury-primary cursor-pointer gap-2 py-2.5">
                    <UploadCloud className="h-4 w-4" />
                    {uploading ? 'Uploading…' : 'Upload Media'}
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>

                {media.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
                    {media.map((m, idx) => (
                      <div key={idx} className="group relative aspect-square overflow-hidden border border-[#D4D4D4] bg-white">
                        {m.media_type === 'video' ? (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-black text-white">
                            <Video className="h-6 w-6 text-[#81D8D0]" />
                            <span className="mt-1 text-[9px] uppercase">Video</span>
                          </div>
                        ) : (
                          <img src={optimizeMediaUrl(m.url, 240)} alt="" className="h-full w-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white opacity-90"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">SKU *</label>
                  <input
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="input-luxury-box mt-1"
                    placeholder="YN-RNG-099"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Price (₹ INR) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-luxury-box mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Creation Title *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-luxury-box mt-1"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-luxury-box mt-1"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Collection</label>
                  <select
                    value={form.collection}
                    onChange={(e) => setForm({ ...form, collection: e.target.value })}
                    className="input-luxury-box mt-1"
                  >
                    <option value="">None</option>
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Metal</label>
                  <select
                    value={form.metal_type}
                    onChange={(e) => setForm({ ...form, metal_type: e.target.value })}
                    className="input-luxury-box mt-1"
                  >
                    <option>Rose Gold</option>
                    <option>Yellow Gold</option>
                    <option>White Gold</option>
                    <option>Platinum</option>
                    <option>Sterling Silver</option>
                    <option>Two-Tone Gold</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Stone</label>
                  <select
                    value={form.stone_type}
                    onChange={(e) => setForm({ ...form, stone_type: e.target.value })}
                    className="input-luxury-box mt-1"
                  >
                    <option>Diamond</option>
                    <option>Lab Diamond</option>
                    <option>Pearl</option>
                    <option>Aquamarine</option>
                    <option>Emerald</option>
                    <option>Sapphire</option>
                    <option>Ruby</option>
                    <option>No Stone</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Carat</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.diamond_carat}
                    onChange={(e) => setForm({ ...form, diamond_carat: e.target.value })}
                    className="input-luxury-box mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="input-luxury-box mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Full Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-luxury-box mt-1"
                />
              </div>

              {/* Variants / Sizes */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Sizes / Variants</label>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [...prev, { size_label: '', stock_quantity: 2, is_available: true }])
                    }
                    className="text-[11px] font-medium text-[#1C958F]"
                  >
                    + Add Size
                  </button>
                </div>
                <div className="space-y-2">
                  {variants.map((v, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        placeholder="Size (e.g. 5, 16 in, OS)"
                        value={v.size_label}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((x, idx) => (idx === i ? { ...x, size_label: e.target.value } : x))
                          )
                        }
                        className="input-luxury-box flex-1"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Qty"
                        value={v.stock_quantity}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((x, idx) =>
                              idx === i ? { ...x, stock_quantity: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="input-luxury-box w-24"
                      />
                      <button
                        type="button"
                        onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))}
                        className="p-2 text-[#B81D3A]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div className="grid grid-cols-2 gap-3 border-t border-[#EFEFEF] pt-4 text-[13px] sm:grid-cols-3">
                {[
                  { key: 'is_active', label: 'Visible in Store' },
                  { key: 'is_featured', label: 'Featured Carousel' },
                  { key: 'is_new_arrival', label: 'New Arrival' },
                  { key: 'is_bestseller', label: 'Bestseller' },
                  { key: 'is_inquiry_only', label: 'Inquiry Only' },
                ].map((f) => (
                  <label key={f.key} className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(form[f.key as keyof typeof form])}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                      className="h-4 w-4 accent-black"
                    />
                    {f.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E5E5] px-5 py-4 pb-safe sm:flex-row sm:justify-end sm:gap-3 sm:px-7">
              <button type="button" onClick={() => setDrawerOpen(false)} className="btn-luxury-outline w-full sm:w-auto">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="btn-luxury-primary w-full sm:w-auto">
                {saving ? 'Saving…' : 'Save Creation'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
