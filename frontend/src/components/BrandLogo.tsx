import React from 'react';
import { useBrand } from '../contexts/BrandContext';

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  light?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', compact = false, light = false }) => {
  const { brand } = useBrand();

  if (brand.logo_url) {
    return (
      <img
        src={brand.logo_url}
        alt={brand.brand_name}
        className={`${compact ? 'h-7' : 'h-10'} w-auto object-contain ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Minimalist faceted diamond emblem */}
      <svg
        width={compact ? 18 : 22}
        height={compact ? 18 : 22}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2L25 11L14 26L3 11L14 2Z"
          stroke={light ? '#FFFFFF' : '#000000'}
          strokeWidth="1.25"
        />
        <path d="M3 11H25" stroke={brand.accent_color || '#81D8D0'} strokeWidth="1.2" />
        <path d="M14 2L9 11L14 26L19 11L14 2Z" stroke={brand.accent_color || '#81D8D0'} strokeWidth="0.9" />
      </svg>
      <span
        className={`font-display whitespace-nowrap uppercase ${
          light ? 'text-white' : 'text-black'
        } ${
          compact
            ? 'text-[13px] font-medium tracking-[0.14em] sm:text-[15px] sm:tracking-[0.2em]'
            : 'text-[20px] font-medium leading-none tracking-[0.2em] md:text-[26px] md:tracking-[0.22em]'
        }`}
      >
        {brand.brand_name || 'Your Name'}
      </span>
    </span>
  );
};
