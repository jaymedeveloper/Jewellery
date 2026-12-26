import React from 'react';
import { X } from 'lucide-react';

interface SizeGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  categoryName?: string;
}

const RING_SIZES = [
  { us: '5', indian: '9', diameter: '15.7 mm', circumference: '49.3 mm' },
  { us: '5.5', indian: '10', diameter: '16.1 mm', circumference: '50.6 mm' },
  { us: '6', indian: '12', diameter: '16.5 mm', circumference: '51.9 mm' },
  { us: '6.5', indian: '13', diameter: '16.9 mm', circumference: '53.1 mm' },
  { us: '7', indian: '14', diameter: '17.3 mm', circumference: '54.4 mm' },
  { us: '7.5', indian: '15', diameter: '17.7 mm', circumference: '55.7 mm' },
  { us: '8', indian: '16', diameter: '18.1 mm', circumference: '57.0 mm' },
];

const CHAIN_LENGTHS = [
  { inches: '16 in', cm: '40.6 cm', fit: 'Sits gracefully at the collarbone' },
  { inches: '18 in', cm: '45.7 cm', fit: 'Classic princess drop below collarbone' },
  { inches: '20 in', cm: '50.8 cm', fit: 'Ideal for layering & statement pendants' },
  { inches: '24 in', cm: '61.0 cm', fit: 'Refined mid-chest evening drape' },
];

export const SizeGuideDrawer: React.FC<SizeGuideDrawerProps> = ({ open, onClose, categoryName }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95] flex justify-end">
      <div className="fixed inset-0 bg-black/35" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 h-[100dvh] w-full max-w-[460px] overflow-y-auto bg-white p-5 pb-safe shadow-drawer animate-slide-in-right sm:p-8">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#1C958F]">Fit &amp; Measure</p>
            <h2 className="mt-1 font-serif text-[26px] font-normal text-black">
              {categoryName ? `${categoryName} Size Guide` : 'Size Guide'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1 text-[#555555] hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-8">
          <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
            Ring Size Chart
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[300px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-black text-[11px] uppercase tracking-[0.12em] text-[#555555]">
                <th className="py-2.5">US Size</th>
                <th className="py-2.5">India</th>
                <th className="py-2.5">Diameter</th>
                <th className="py-2.5">Circum.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECECEC]">
              {RING_SIZES.map((r) => (
                <tr key={r.us}>
                  <td className="py-2.5 font-medium text-black">{r.us}</td>
                  <td className="py-2.5 text-[#444444]">{r.indian}</td>
                  <td className="py-2.5 text-[#444444]">{r.diameter}</td>
                  <td className="py-2.5 text-[#444444]">{r.circumference}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        <div className="mt-10">
          <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
            Necklace &amp; Chain Lengths
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[300px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-black text-[11px] uppercase tracking-[0.12em] text-[#555555]">
                <th className="py-2.5">Length (in)</th>
                <th className="py-2.5">Length (cm)</th>
                <th className="py-2.5">How It Wears</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECECEC]">
              {CHAIN_LENGTHS.map((c) => (
                <tr key={c.inches}>
                  <td className="py-2.5 font-medium text-black">{c.inches}</td>
                  <td className="py-2.5 text-[#444444]">{c.cm}</td>
                  <td className="py-2.5 text-[#555555]">{c.fit}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        <div className="mt-8 border border-[#81D8D0] bg-[#F2FBFA] p-4 text-[12px] leading-relaxed text-[#333333]">
          <strong>Complimentary Sizing Assistance:</strong> Unsure of your fit? Our Client Advisors
          can mail a ring sizer or verify measurements during a private video consultation.
        </div>
      </aside>
    </div>
  );
};
