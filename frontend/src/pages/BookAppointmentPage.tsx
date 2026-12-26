import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, MapPin, Phone } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useBrand } from '../contexts/BrandContext';
import { useToast } from '../contexts/ToastContext';
import { Footer } from '../components/Footer';
import type { BoutiqueStore } from '../types';

export const BookAppointmentPage: React.FC = () => {
  const { categories, collections } = useBrand();
  const toast = useToast();
  const [stores, setStores] = useState<BoutiqueStore[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: 'Ms.',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    preferred_contact: 'both',
    preferred_date: '',
    preferred_slot: '11:00 AM – 4:00 PM',
    category: 'Bridal & Engagement',
    collection: 'Any Collection',
    store: '',
    consultation_type: 'in_store' as 'in_store' | 'virtual',
    message: '',
  });

  useEffect(() => {
    api
      .get<{ results: BoutiqueStore[] }>('/stores/')
      .then((res) => setStores(res.data.results))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/appointments/', {
        ...form,
        store: form.store ? Number(form.store) : null,
        preferred_date: form.preferred_date || null,
      });
      setSubmitted(true);
      toast.success('Consultation request received.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1220px] px-4 py-10 sm:px-6 md:py-20">
        <div className="mb-10 text-center md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">
            Private Salon Experience
          </p>
          <h1 className="mt-2 font-serif text-[32px] font-normal leading-tight text-black sm:text-[38px] md:text-[46px]">
            Consult a Diamond Specialist
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[14px] text-[#555555]">
            Schedule an intimate in-boutique viewing or a personalized virtual consultation with our
            certified gemologists.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Left: Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border border-[#81D8D0] bg-[#F2FBFA] p-12 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#1C958F]" />
                <h2 className="mt-4 font-serif text-3xl text-black">Appointment Requested</h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-[#444444]">
                  Thank you, {form.first_name}. Our boutique team has received your request and will
                  confirm your preferred slot shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-luxury-outline mt-8"
                >
                  Book Another Consultation
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Title
                    </label>
                    <select
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="input-luxury-line"
                    >
                      <option>Ms.</option>
                      <option>Mr.</option>
                      <option>Mrs.</option>
                      <option>Dr.</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      First Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.first_name}
                      onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                      className="input-luxury-line"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Last Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.last_name}
                      onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                      className="input-luxury-line"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="input-luxury-line"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Telephone (+91) *
                    </label>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="input-luxury-line"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 text-[13px]">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      checked={form.consultation_type === 'in_store'}
                      onChange={() => setForm({ ...form, consultation_type: 'in_store' })}
                      className="accent-black"
                    />
                    In-Boutique Visit
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      checked={form.consultation_type === 'virtual'}
                      onChange={() => setForm({ ...form, consultation_type: 'virtual' })}
                      className="accent-black"
                    />
                    Virtual Video Consultation
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={form.preferred_date}
                      onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                      className="input-luxury-line"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Preferred Time Slot
                    </label>
                    <select
                      value={form.preferred_slot}
                      onChange={(e) => setForm({ ...form, preferred_slot: e.target.value })}
                      className="input-luxury-line"
                    >
                      <option>11:00 AM – 4:00 PM</option>
                      <option>4:00 PM – 8:00 PM</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Choose a Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="input-luxury-line"
                    >
                      <option>Bridal &amp; Engagement</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Choose a Collection
                    </label>
                    <select
                      value={form.collection}
                      onChange={(e) => setForm({ ...form, collection: e.target.value })}
                      className="input-luxury-line"
                    >
                      <option>Any Collection</option>
                      {collections.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {form.consultation_type === 'in_store' && (
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Preferred Boutique Location
                    </label>
                    <select
                      value={form.store}
                      onChange={(e) => setForm({ ...form, store: e.target.value })}
                      className="input-luxury-line"
                    >
                      <option value="">Select a Boutique</option>
                      {stores.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.city})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="input-luxury-box mt-2"
                    placeholder="Share any designs, carat preferences, or special occasion details..."
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-luxury-primary w-full sm:w-auto sm:px-14">
                  {submitting ? 'Submitting…' : 'Submit Request'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Boutique Directory Sidebar */}
          <aside className="space-y-6 lg:col-span-5">
            <h2 className="font-serif text-[26px] text-black">Our Boutiques</h2>
            {stores.map((s) => (
              <div key={s.id} className="border border-[#E5E5E5] p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#1C958F]">
                  {s.city}
                </p>
                <h3 className="mt-1 font-serif text-[22px] text-black">{s.name}</h3>
                <div className="mt-3 space-y-2 text-[13px] text-[#555555]">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-black" />
                    {s.address}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-black" />
                    {s.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-black" />
                    {s.hours}
                  </p>
                </div>
              </div>
            ))}
          </aside>
        </div>
      </div>

      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Book Appointment' }]} />
    </div>
  );
};
