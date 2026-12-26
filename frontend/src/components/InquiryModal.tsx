import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useToast } from '../contexts/ToastContext';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  product?: { id: number; name: string; sku?: string } | null;
  defaultType?: string;
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
  open,
  onClose,
  product = null,
  defaultType = 'general',
}) => {
  const toast = useToast();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    inquiry_type: product ? 'product' : defaultType,
    preferred_contact: 'both',
    subject: product ? `Inquiry regarding ${product.name}` : '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/inquiries/', {
        ...form,
        inquiry_type: product ? 'product' : form.inquiry_type,
        product: product?.id ?? null,
        source_page: window.location.pathname,
      });
      setSubmitted(true);
      toast.success('Inquiry sent to our Client Advisor team.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} aria-hidden="true" />
      <div className="relative z-10 max-h-[92dvh] w-full max-w-xl overflow-y-auto bg-white p-5 pb-safe shadow-luxury animate-fade-in sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close inquiry modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#666666] hover:text-black sm:right-6 sm:top-6"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#1C958F]" />
            <h3 className="mt-4 font-serif text-3xl text-black">Thank You</h3>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#555555]">
              Your inquiry has been received by our boutique team. A Client Advisor will connect
              with you shortly.
            </p>
            <button type="button" onClick={handleClose} className="btn-luxury-primary mt-8">
              Continue Exploring
            </button>
          </div>
        ) : (
          <>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#1C958F]">
              Client Advisory
            </p>
            <h3 className="mt-1 font-serif text-[30px] font-normal text-black">
              {product ? 'Inquire About This Creation' : 'Send an Inquiry'}
            </h3>
            {product && (
              <p className="mt-2 border-l-2 border-[#81D8D0] pl-3 text-[13px] text-[#444444]">
                {product.name} {product.sku ? `(${product.sku})` : ''}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                    placeholder="Your name"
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
                    placeholder="+91 98XXX XXXXX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                    Preferred Contact
                  </label>
                  <select
                    value={form.preferred_contact}
                    onChange={(e) => setForm({ ...form, preferred_contact: e.target.value })}
                    className="input-luxury-line"
                  >
                    <option value="both">Telephone &amp; Email</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="phone">Telephone</option>
                    <option value="email">Email</option>
                  </select>
                </div>
              </div>

              {!product && (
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
                    <option value="advertising">Press &amp; Advertising Collaboration</option>
                    <option value="support">Order Support</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input-luxury-box mt-2"
                  placeholder="Tell us about the piece, sizing, customization, or date you have in mind..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-luxury-primary w-full"
              >
                {submitting ? 'Sending Inquiry…' : 'Submit Inquiry'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
