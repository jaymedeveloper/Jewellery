import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Calendar, ChevronRight, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { useBrand } from '../contexts/BrandContext';

interface ConciergeDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  onOpenInquiry: () => void;
}

export const ConciergeDrawer: React.FC<ConciergeDrawerProps> = ({
  open,
  onClose,
  onOpen,
  onOpenInquiry,
}) => {
  const { brand } = useBrand();
  const location = useLocation();
  const isPdp = location.pathname.startsWith('/product/');

  return (
    <>
      {/* Bottom-right circular Tiffany Blue floating concierge trigger (clears mobile PDP sticky bar) */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open Client Care"
        className={`fixed right-4 z-40 flex h-[52px] w-[52px] flex-col items-center justify-center rounded-full text-black shadow-luxury transition-transform duration-200 hover:scale-105 sm:right-6 sm:h-[64px] sm:w-[64px] ${
          isPdp ? 'bottom-24 lg:bottom-6' : 'bottom-5 sm:bottom-6'
        }`}
        style={{ backgroundColor: brand.accent_color || '#81D8D0' }}
      >
        <Bell className="h-[18px] w-[18px] stroke-[1.5] sm:h-5 sm:w-5" />
        <span className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.06em] sm:text-[9px] sm:tracking-[0.08em]">
          Contact
        </span>
      </button>

      {/* Right-Side Slide-Over Concierge Drawer */}
      {open && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-[100dvh] w-full max-w-[420px] flex-col overflow-y-auto bg-white p-6 shadow-drawer animate-slide-in-right sm:p-8">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-5">
              <h2 className="font-serif text-[26px] font-normal text-black">Client Care</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1 text-[#555555] hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-6 text-[13px] leading-relaxed text-[#555555]">
              For questions about gifting, bespoke sizing, pricing, or advertising partnerships, our
              dedicated Advisors are here to assist you.
            </p>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenInquiry();
                }}
                className="flex w-full items-center justify-between border border-[#D4D4D4] px-5 py-4 text-left transition hover:border-black"
              >
                <span className="flex items-center gap-3 text-[13px] font-medium text-black">
                  <MessageCircle className="h-4 w-4 text-[#1C958F]" />
                  Send a Direct Inquiry
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </button>

              <Link
                to="/book-appointment"
                onClick={onClose}
                className="flex w-full items-center justify-between border border-[#D4D4D4] px-5 py-4 transition hover:border-black"
              >
                <span className="flex items-center gap-3 text-[13px] font-medium text-black">
                  <Calendar className="h-4 w-4 text-[#1C958F]" />
                  Book a Private Appointment
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </Link>

              <a
                href={`tel:${brand.support_phone}`}
                className="flex w-full items-center justify-between border border-[#D4D4D4] px-5 py-4 transition hover:border-black"
              >
                <span className="flex items-center gap-3 text-[13px] text-black">
                  <Phone className="h-4 w-4 text-[#666666]" />
                  <span>Call {brand.support_phone}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </a>

              <a
                href={`mailto:${brand.support_email}`}
                className="flex w-full items-center justify-between border border-[#D4D4D4] px-5 py-4 transition hover:border-black"
              >
                <span className="flex items-center gap-3 text-[13px] text-black">
                  <Mail className="h-4 w-4 text-[#666666]" />
                  <span>{brand.support_email}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </a>
            </div>

            <div className="mt-auto border-t border-[#EAEAEA] pt-5 text-[12px] text-[#666666]">
              <p className="font-medium text-black">Hours of Operation</p>
              <p className="mt-1">{brand.support_hours}</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
