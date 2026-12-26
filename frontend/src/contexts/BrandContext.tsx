import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { BrandSettings, Category, Collection } from '../types';

const DEFAULT_BRAND: BrandSettings = {
  id: 1,
  brand_name: 'Your Name',
  brand_tagline: 'Timeless Fine Jewellery & Bespoke Craftsmanship',
  logo_url: '',
  accent_color: '#81D8D0',
  announcement_enabled: true,
  announcement_text: 'Complimentary Signature Gift Wrapping & Insured Shipping Across India',
  announcement_link_label: 'Explore Gifts',
  announcement_link_url: '/collections?featured=true',
  support_email: 'concierge@yourname.com',
  support_phone: '+91 98765 43210',
  support_hours: 'Daily, 11:00 AM – 8:00 PM IST',
  whatsapp_number: '+919876543210',
  currency_symbol: '₹',
  meta_description: '',
  instagram_url: '',
  facebook_url: '',
  youtube_url: '',
};

interface BrandContextValue {
  brand: BrandSettings;
  categories: Category[];
  collections: Collection[];
  refreshBrand: () => Promise<void>;
  setBrandDirect: (b: BrandSettings) => void;
}

const BrandContext = createContext<BrandContextValue | null>(null);

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brand, setBrand] = useState<BrandSettings>(DEFAULT_BRAND);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  const applyTheme = useCallback((b: BrandSettings) => {
    if (b.accent_color) {
      document.documentElement.style.setProperty('--brand-accent', b.accent_color);
    }
    if (b.brand_name) {
      document.title = `${b.brand_name} | Fine Jewellery & Bespoke Craftsmanship`;
    }
  }, []);

  const refreshBrand = useCallback(async () => {
    try {
      const [bRes, catRes, colRes] = await Promise.all([
        api.get<BrandSettings>('/brand/'),
        api.get<Category[]>('/categories/'),
        api.get<Collection[]>('/collections/'),
      ]);
      setBrand(bRes.data);
      setCategories(catRes.data);
      setCollections(colRes.data);
      applyTheme(bRes.data);
    } catch {
      // Keep default luxury brand config gracefully if backend is momentarily offline
    }
  }, [applyTheme]);

  useEffect(() => {
    refreshBrand();
  }, [refreshBrand]);

  const setBrandDirect = useCallback(
    (b: BrandSettings) => {
      setBrand(b);
      applyTheme(b);
    },
    [applyTheme]
  );

  return (
    <BrandContext.Provider value={{ brand, categories, collections, refreshBrand, setBrandDirect }}>
      {children}
    </BrandContext.Provider>
  );
};

export function useBrand() {
  const ctx = useContext(BrandContext);
  if (!ctx) throw new Error('useBrand must be used within BrandProvider');
  return ctx;
}
