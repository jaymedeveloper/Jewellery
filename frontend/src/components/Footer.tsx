import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBrand } from '../contexts/BrandContext';
import { useToast } from '../contexts/ToastContext';
import { api, getApiErrorMessage } from '../lib/api';

interface FooterProps {
  breadcrumb?: Array<{ label: string; to?: string }>;
}

export const Footer: React.FC<FooterProps> = ({ breadcrumb }) => {
  const { brand } = useBrand();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }
    if (!consent) {
      toast.error('Please agree to the Privacy Policy to subscribe.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ message: string }>('/newsletter/', {
        email: email.trim(),
        consent: true,
      });
      toast.success(res.data.message);
      setEmail('');
      setConsent(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const trail = breadcrumb && breadcrumb.length > 0 ? breadcrumb : [{ label: 'Home' }];

  return (
    <footer className="mt-16 bg-white">
      {/* Tiffany-Blue-bordered breadcrumb strip (matching tiffany.co.in) */}
      <div
        className="flex min-h-[42px] items-center justify-center border-t border-b-[4px] px-4 py-2 text-[12px] tracking-[0.06em] text-[#555555]"
        style={{
          borderTopColor: brand.accent_color || '#81D8D0',
          borderBottomColor: brand.accent_color || '#81D8D0',
        }}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          {trail.map((item, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-[#999999]">/</span>}
              {item.to ? (
                <Link to={item.to} className="transition hover:text-black">
                  {item.label}
                </Link>
              ) : (
                <span className="text-black">{item.label}</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Spacious 4-Column White Footer */}
      <div className="mx-auto grid max-w-[1360px] grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 md:px-10">
        <div className="lg:col-span-3">
          <h3 className="mb-5 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-black">
            Client Care
          </h3>
          <ul className="space-y-2.5 text-[13px] text-[#555555]">
            <li>
              <Link to="/inquire" className="transition hover:text-black">
                Contact Us &amp; Inquiries
              </Link>
            </li>
            <li>
              <Link to="/book-appointment" className="transition hover:text-black">
                Book an Appointment
              </Link>
            </li>
            <li>
              <Link to="/stores" className="transition hover:text-black">
                Find a Boutique
              </Link>
            </li>
            <li>
              <Link to="/collections" className="transition hover:text-black">
                Jewellery Care &amp; Sizing
              </Link>
            </li>
            <li>
              <a href={`tel:${brand.support_phone}`} className="transition hover:text-black">
                {brand.support_phone}
              </a>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-5 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-black">
            Our Maison
          </h3>
          <ul className="space-y-2.5 text-[13px] text-[#555555]">
            <li>
              <Link to="/collections" className="transition hover:text-black">
                All Creations
              </Link>
            </li>
            <li>
              <Link to="/collections?featured=true" className="transition hover:text-black">
                Signature Gifts
              </Link>
            </li>
            <li>
              <Link to="/collections?new_arrival=true" className="transition hover:text-black">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link to="/collections?category=rings" className="transition hover:text-black">
                Bridal &amp; Solitaires
              </Link>
            </li>
            <li>
              <Link to="/admin" className="transition hover:text-black">
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-5 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-black">
            Promises &amp; Standards
          </h3>
          <ul className="space-y-2.5 text-[13px] text-[#555555]">
            <li>BIS 750 &amp; Platinum Hallmarked</li>
            <li>GIA &amp; IGI Certified Natural Diamonds</li>
            <li>Complimentary Insured Delivery</li>
            <li>7-Day Hassle-Free Returns</li>
            <li>Responsibly Sourced Precious Metals</li>
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-4">
          <h3 className="mb-4 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-black">
            Latest From {brand.brand_name}
          </h3>
          <p className="text-[13px] leading-relaxed text-[#555555]">
            Be the first to know about high-jewellery launches, private salon previews, and seasonal
            gifting guides.
          </p>
          <form onSubmit={handleSubscribe} className="mt-5 space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="input-luxury-line"
            />
            <label className="flex cursor-pointer items-start gap-2.5 text-[11px] leading-snug text-[#666666]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded-none border-[#999999] accent-black"
              />
              <span>
                I agree to receive editorial updates and accept the Privacy Policy. You may
                unsubscribe at any time.
              </span>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="btn-luxury-outline w-full sm:w-auto"
            >
              {submitting ? 'Subscribing…' : 'Sign Up'}
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#EFEFEF] py-6 text-center text-[11px] tracking-[0.08em] text-[#777777]">
        &copy; {new Date().getFullYear()} {brand.brand_name}. All rights reserved. Crafted for fine
        jewellery excellence.
      </div>
    </footer>
  );
};
