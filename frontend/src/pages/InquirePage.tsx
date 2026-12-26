import React, { useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useBrand } from '../contexts/BrandContext';
import { useToast } from '../contexts/ToastContext';
import { Footer } from '../components/Footer';

export const InquirePage: React.FC = () => {
  const { brand } = useBrand();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    inquiry_type: 'general',
    preferred_contact: 'both',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/inquiries/', { ...form, source_page: '/inquire' });
      setSubmitted(true);
      toast.success('Inquiry delivered directly to our Admin & Client Care team.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6 md:py-20">
        <div className="mb-10 text-center md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">
            Direct Concierge &amp; Partnerships
          </p>
          <h1 className="mt-2 font-serif text-[32px] font-normal leading-tight text-black sm:text-[38px] md:text-[46px]">
            Contact &amp; Inquiries
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[14px] text-[#555555]">
            Ask about custom designs, product pricing, bridal suites, or brand &amp; advertising
            collaborations. Every inquiry goes directly to our Admin desk.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border border-[#81D8D0] bg-[#F2FBFA] p-12 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#1C958F]" />
                <h2 className="mt-4 font-serif text-3xl text-black">Message Received</h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-[#444444]">
                  Thank you for reaching out. Your inquiry is logged and our Client Advisor will
                  contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ ...form, subject: '', message: '' });
                  }}
                  className="btn-luxury-outline mt-8"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      className="input-luxury-line"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                      Phone / WhatsApp *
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
                      Inquiry Type
                    </label>
                    <select
                      value={form.inquiry_type}
                      onChange={(e) => setForm({ ...form, inquiry_type: e.target.value })}
                      className="input-luxury-line"
                    >
                      <option value="general">General Inquiry</option>
                      <option value="product">Product Pricing &amp; Availability</option>
                      <option value="bridal">Bridal &amp; Engagement</option>
                      <option value="custom_order">Bespoke / Custom Design</option>
                      <option value="advertising">Press &amp; Advertising</option>
                      <option value="support">Order Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="input-luxury-line"
                    placeholder="Brief topic..."
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="input-luxury-box mt-2"
                    placeholder="Share how our Advisors may assist you..."
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-luxury-primary w-full sm:w-auto sm:px-14">
                  {submitting ? 'Sending…' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-4 lg:col-span-5">
            <div className="border border-[#81D8D0] bg-[#F2FBFA] p-6">
              <Phone className="h-5 w-5 text-[#1C958F]" />
              <h3 className="mt-3 font-serif text-xl text-black">Telephone Concierge</h3>
              <p className="mt-1 text-sm text-[#444444]">{brand.support_phone}</p>
              <p className="mt-1 text-xs text-[#666666]">{brand.support_hours}</p>
            </div>
            <div className="border border-[#E5E5E5] p-6">
              <Mail className="h-5 w-5 text-black" />
              <h3 className="mt-3 font-serif text-xl text-black">Email Us</h3>
              <p className="mt-1 text-sm text-[#444444]">{brand.support_email}</p>
            </div>
            {brand.whatsapp_number && (
              <a
                href={`https://wa.me/${brand.whatsapp_number.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between border border-black bg-black p-6 text-white transition hover:bg-[#222222]"
              >
                <div>
                  <MessageCircle className="h-5 w-5 text-[#81D8D0]" />
                  <h3 className="mt-2 font-serif text-xl">WhatsApp Advisory</h3>
                  <p className="text-xs text-white/75">Chat directly with a Client Specialist</p>
                </div>
                <span className="text-xs uppercase tracking-[0.16em] text-[#81D8D0]">Open &rsaquo;</span>
              </a>
            )}
          </aside>
        </div>
      </div>

      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Inquire' }]} />
    </div>
  );
};
