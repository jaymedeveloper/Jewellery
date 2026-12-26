import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { optimizeMediaUrl } from '../lib/format';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import type { HomePayload } from '../types';

export const HomePage: React.FC = () => {
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPromoPill, setShowPromoPill] = useState(true);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get<HomePayload>('/home/')
      .then((res) => {
        if (active) {
          setData(res.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'left' ? -carouselRef.current.clientWidth * 0.75 : carouselRef.current.clientWidth * 0.75,
      behavior: 'smooth',
    });
  };

  if (loading) {
    return (
      <div className="bg-white">
        <div className="skeleton h-[72vh] w-full" />
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-6 py-14 md:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton aspect-square w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 h-1 w-14 bg-[#81D8D0]" />
        <h1 className="font-serif text-3xl text-black">Unable to Load Showcase</h1>
        <p className="mt-2 max-w-md text-sm text-[#666666]">{error || 'Please try refreshing.'}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-luxury-primary mt-6"
        >
          Retry
        </button>
      </div>
    );
  }

  const hero = data.banners.hero[0];
  const editorialPair = data.banners.editorial_pair.slice(0, 2);
  const splitStory = data.banners.split_story[0];
  const splitAppt = data.banners.split_appointment[0];
  const experienceCards = data.banners.experience_card.slice(0, 3);
  const promoPill = data.banners.promo_pill[0];

  return (
    <div className="bg-white">
      {/* 1. Full-Bleed Campaign Hero Banner */}
      {hero && (
        <section className="relative h-[74svh] min-h-[460px] max-h-[820px] w-full overflow-hidden bg-[#102627]">
          {hero.media_type === 'video' ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={hero.poster_url || undefined}
              className="h-full w-full object-cover"
              src={hero.media_url}
            />
          ) : (
            <img
              src={optimizeMediaUrl(hero.media_url, 1920)}
              alt={hero.title}
              className="h-full w-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/10" />
          <div className="absolute inset-0 flex flex-col items-center justify-end px-5 pb-12 text-center sm:px-6 sm:pb-16 md:pb-24">
            {hero.media_type === 'video' && (
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-black/30 text-white backdrop-blur-sm sm:mb-5 sm:h-12 sm:w-12">
                <Play className="ml-0.5 h-5 w-5 fill-white" />
              </span>
            )}
            <h1 className="font-serif text-[36px] font-normal leading-[1.08] tracking-[0.02em] text-white sm:text-[48px] md:text-[64px]">
              {hero.title}
            </h1>
            {hero.subtitle && (
              <p className="mt-2.5 max-w-xl text-[13px] font-light leading-relaxed tracking-[0.03em] text-white/90 sm:mt-3 sm:text-[14px] md:text-[15px]">
                {hero.subtitle}
              </p>
            )}
            <Link
              to={hero.cta_url || '/collections'}
              className="mt-6 inline-flex w-full max-w-[240px] items-center justify-center rounded-none bg-white px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-black transition hover:bg-[#81D8D0] sm:mt-7 sm:w-auto sm:max-w-none sm:px-10"
            >
              {hero.cta_label || 'Explore Now'}
            </Link>
          </div>
        </section>
      )}

      {/* 2. Featured Product Carousel (5-column clean strip with heart icon) */}
      {data.featured_products.length > 0 && (
        <section className="relative mx-auto max-w-[1440px] px-4 py-14 md:px-10 md:py-20">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">
                Curated Icons
              </p>
              <h2 className="mt-1 font-serif text-[30px] font-normal text-black md:text-[36px]">
                Signature Creations
              </h2>
            </div>
            <Link
              to="/collections?featured=true"
              className="border-b border-black pb-0.5 text-[11px] uppercase tracking-[0.16em] text-black transition hover:border-[#81D8D0] hover:text-[#1C958F]"
            >
              View All &rsaquo;
            </Link>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Previous featured products"
              className="absolute -left-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#E5E5E5] bg-white/95 text-black transition hover:border-black md:flex"
            >
              <ChevronLeft className="h-5 w-5 stroke-[1.3]" />
            </button>

            <div
              ref={carouselRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {data.featured_products.map((product) => (
                <div
                  key={product.id}
                  className="w-[68%] shrink-0 snap-start sm:w-[44%] md:w-[29%] lg:w-[calc(20%-13px)]"
                >
                  <ProductCard product={product} minimal />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Next featured products"
              className="absolute -right-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#E5E5E5] bg-white/95 text-black transition hover:border-black md:flex"
            >
              <ChevronRight className="h-5 w-5 stroke-[1.3]" />
            </button>
          </div>
        </section>
      )}

      {/* 3. 2-Column Editorial Feature Grid */}
      {editorialPair.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 pb-16 md:px-10 md:pb-24">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {editorialPair.map((tile) => (
              <Link key={tile.id} to={tile.cta_url} className="group block text-center">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5F5F5]">
                  <img
                    src={optimizeMediaUrl(tile.media_url, 1200)}
                    alt={tile.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-5 font-serif text-[26px] font-normal text-black md:text-[30px]">
                  {tile.title}
                </h3>
                <span className="mt-1.5 inline-block border-b border-transparent text-[11px] uppercase tracking-[0.18em] text-[#555555] transition group-hover:border-black group-hover:text-black">
                  {tile.cta_label} &rsaquo;
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. 50/50 Split Editorial Story Banner */}
      {splitStory && (
        <section className="mx-auto max-w-[1440px] bg-[#FAFAFA]">
          <div className="grid grid-cols-1 items-center lg:grid-cols-2">
            <div className="order-2 flex flex-col items-center justify-center px-6 py-12 text-center sm:px-10 md:px-20 lg:order-1 lg:py-24">
              <div className="mb-4 h-[2px] w-10 bg-[#81D8D0] sm:mb-5" />
              <h2 className="font-serif text-[30px] font-normal leading-tight text-black sm:text-[34px] md:text-[42px]">
                {splitStory.title}
              </h2>
              <p className="mt-3.5 max-w-md text-[13px] leading-relaxed text-[#555555] sm:mt-4 sm:text-[14px]">
                {splitStory.subtitle}
              </p>
              <Link
                to={splitStory.cta_url}
                className="mt-7 inline-flex items-center border-b border-black pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-black transition hover:border-[#81D8D0] hover:text-[#1C958F] sm:mt-8"
              >
                {splitStory.cta_label} &rsaquo;
              </Link>
            </div>
            <div className="order-1 aspect-[5/4] w-full overflow-hidden lg:order-2 lg:aspect-auto lg:h-[560px]">
              <img
                src={optimizeMediaUrl(splitStory.media_url, 1200)}
                alt={splitStory.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* 5. "Shop by Category" 6-Column Moody Teal Tile Strip */}
      {data.categories.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:py-16 md:px-10 md:py-24">
          <h2 className="mb-8 text-center font-serif text-[28px] font-normal text-black sm:mb-10 sm:text-[32px] md:text-[38px]">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/collections?category=${cat.slug}`}
                className="group block text-center"
              >
                <div className="aspect-square w-full overflow-hidden bg-[#0E2B2E]">
                  <img
                    src={optimizeMediaUrl(cat.image_url, 600)}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-black transition group-hover:text-[#1C958F] sm:mt-3.5 sm:text-[11px] sm:tracking-[0.14em]">
                  {cat.name} &rsaquo;
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. Reversed 50/50 Split Appointment Banner */}
      {splitAppt && (
        <section className="mx-auto max-w-[1440px] bg-[#F7F9F9]">
          <div className="grid grid-cols-1 items-center lg:grid-cols-2">
            <div className="aspect-[5/4] w-full overflow-hidden lg:aspect-auto lg:h-[540px]">
              <img
                src={optimizeMediaUrl(splitAppt.media_url, 1200)}
                alt={splitAppt.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center sm:px-10 md:px-20 lg:py-24">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#1C958F]">
                Private Salon &amp; Virtual Care
              </p>
              <h2 className="mt-2 font-serif text-[30px] font-normal leading-tight text-black sm:text-[34px] md:text-[42px]">
                {splitAppt.title}
              </h2>
              <p className="mt-3.5 max-w-md text-[13px] leading-relaxed text-[#555555] sm:mt-4 sm:text-[14px]">
                {splitAppt.subtitle}
              </p>
              <div className="mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:justify-center sm:gap-4">
                <Link to={splitAppt.cta_url || '/book-appointment'} className="btn-luxury-primary w-full sm:w-auto">
                  {splitAppt.cta_label || 'Book Consultation'}
                </Link>
                <Link to="/inquire" className="btn-luxury-outline w-full sm:w-auto">
                  Send Inquiry
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. 3-Column Brand Trust & Experience Grid */}
      {experienceCards.length > 0 && (
        <section className="mx-auto max-w-[1380px] px-4 py-16 md:px-10 md:py-24">
          <h2 className="mb-12 text-center font-serif text-[32px] font-normal text-black md:text-[38px]">
            The Maison Experience
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {experienceCards.map((card) => (
              <Link key={card.id} to={card.cta_url} className="group block text-center">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5F5F5]">
                  <img
                    src={optimizeMediaUrl(card.media_url, 900)}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-5 font-serif text-[23px] font-normal text-black">{card.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-[#555555]">
                  {card.subtitle}
                </p>
                <span className="mt-3 inline-block border-b border-transparent text-[11px] uppercase tracking-[0.16em] text-black transition group-hover:border-black">
                  {card.cta_label} &rsaquo;
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Floating Bottom-Left Tiffany Blue Promo Pill */}
      {promoPill && showPromoPill && (
        <div className="fixed bottom-6 left-6 z-30 hidden items-center gap-2 sm:flex">
          <Link
            to={promoPill.cta_url}
            className="bg-[#81D8D0] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-black shadow-luxury transition hover:bg-[#6ecbc2]"
          >
            {promoPill.title}
          </Link>
          <button
            type="button"
            onClick={() => setShowPromoPill(false)}
            aria-label="Dismiss promotion"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-white transition hover:bg-[#333333]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <Footer breadcrumb={[{ label: 'Home' }]} />
    </div>
  );
};
