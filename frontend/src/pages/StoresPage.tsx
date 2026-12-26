import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, Search } from 'lucide-react';
import { api } from '../lib/api';
import { Footer } from '../components/Footer';
import type { BoutiqueStore } from '../types';

export const StoresPage: React.FC = () => {
  const [stores, setStores] = useState<BoutiqueStore[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [city, setCity] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (city !== 'all') params.set('city', city);
    if (search.trim()) params.set('search', search.trim());
    api
      .get<{ results: BoutiqueStore[]; cities: string[] }>(`/stores/?${params.toString()}`)
      .then((res) => {
        setStores(res.data.results);
        setCities(res.data.cities);
      })
      .finally(() => setLoading(false));
  }, [city, search]);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1220px] px-4 py-10 sm:px-6 md:py-14">
        <div className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">
            Boutiques &amp; Salons
          </p>
          <h1 className="mt-2 font-serif text-[32px] font-normal leading-tight text-black sm:text-[38px] md:text-[46px]">
            Find a Store
          </h1>
        </div>

        <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-4 sm:flex-row">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="input-luxury-box sm:w-52"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#888888]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by city, area, or boutique..."
              className="input-luxury-box pl-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-56" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {stores.map((s) => (
              <div key={s.id} className="flex flex-col border border-[#81D8D0] bg-white p-7">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1C958F]">
                  {s.city}
                </span>
                <h2 className="mt-1.5 font-serif text-[24px] text-black">{s.name}</h2>
                <div className="mt-4 flex-1 space-y-2.5 text-[13px] text-[#555555]">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-black" />
                    {s.address}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-black" />
                    {s.phone}
                  </p>
                  {s.email && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 shrink-0 text-black" />
                      {s.email}
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-black" />
                    {s.hours}
                  </p>
                </div>
                <Link to="/book-appointment" className="btn-luxury-outline mt-6 w-full">
                  Book Appointment
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Boutique Locator' }]} />
    </div>
  );
};
