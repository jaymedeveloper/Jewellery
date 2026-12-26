import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUp, ChevronDown, Grid3X3, LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useBrand } from '../contexts/BrandContext';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import type { ProductListItem } from '../types';

interface Facets {
  metals: string[];
  stones: string[];
  origins: string[];
}

export const CollectionsPage: React.FC = () => {
  const { categories, collections } = useBrand();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [facets, setFacets] = useState<Facets>({ metals: [], stones: [], origins: [] });
  const [count, setCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileFiltersOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileFiltersOpen]);

  const activeCategory = searchParams.get('category') || '';
  const activeCollection = searchParams.get('collection') || '';
  const activeMetal = searchParams.get('metal') || '';
  const activeStone = searchParams.get('stone') || '';
  const activeMaxPrice = searchParams.get('max_price') || '';
  const activeSort = searchParams.get('sort') || 'recommended';
  const activeSearch = searchParams.get('search') || '';
  const activePage = Number(searchParams.get('page') || 1);
  const activeFeatured = searchParams.get('featured') || '';
  const activeNew = searchParams.get('new_arrival') || '';
  const activeBestseller = searchParams.get('bestseller') || '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
    setOpenDropdown(null);
  };

  const clearAllFilters = () => setSearchParams({});

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{
        count: number;
        total_pages: number;
        results: ProductListItem[];
        facets?: Facets;
      }>(`/products/?${searchParams.toString()}`);
      setProducts(res.data.results);
      setCount(res.data.count);
      setTotalPages(res.data.total_pages || 1);
      if (res.data.facets) setFacets(res.data.facets);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchProducts]);

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);
  const activeCollectionObj = collections.find((c) => c.slug === activeCollection);

  const pageTitle = activeSearch
    ? `Search: “${activeSearch}”`
    : activeCategoryObj
    ? activeCategoryObj.name
    : activeCollectionObj
    ? activeCollectionObj.name
    : activeFeatured
    ? 'Signature Gifts'
    : activeNew
    ? 'New Arrivals'
    : activeBestseller
    ? 'Most Coveted'
    : 'Fine Jewellery';

  const activeChips = [
    activeCategory && { key: 'category', label: activeCategoryObj?.name || activeCategory },
    activeCollection && { key: 'collection', label: activeCollectionObj?.name || activeCollection },
    activeMetal && { key: 'metal', label: activeMetal },
    activeStone && { key: 'stone', label: activeStone },
    activeMaxPrice && { key: 'max_price', label: `Under ₹${Number(activeMaxPrice).toLocaleString('en-IN')}` },
    activeSearch && { key: 'search', label: `“${activeSearch}”` },
    activeFeatured && { key: 'featured', label: 'Featured' },
    activeNew && { key: 'new_arrival', label: 'New Arrivals' },
    activeBestseller && { key: 'bestseller', label: 'Bestsellers' },
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  const renderFilterMenu = (
    id: string,
    label: string,
    options: Array<{ value: string; label: string }>,
    currentVal: string,
    paramKey: string
  ) => (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpenDropdown(openDropdown === id ? null : id)}
        className={`flex items-center gap-1.5 py-2 text-[12px] tracking-[0.04em] transition ${
          currentVal ? 'font-medium text-black underline decoration-[#81D8D0] underline-offset-4' : 'text-[#444444] hover:text-black'
        }`}
      >
        <span>{label}</span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {openDropdown === id && (
        <div className="absolute left-0 top-full z-30 mt-1 min-w-[220px] border border-[#222222] bg-white p-3 shadow-luxury animate-fade-in">
          <button
            type="button"
            onClick={() => updateParam(paramKey, '')}
            className={`mb-1 flex w-full items-center justify-between px-2 py-1.5 text-left text-[12px] hover:bg-[#F5F5F5] ${
              !currentVal ? 'font-semibold text-black' : 'text-[#666666]'
            }`}
          >
            All {label}
          </button>
          <div className="max-h-60 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateParam(paramKey, opt.value)}
                className="flex w-full items-center gap-2.5 px-2 py-1.5 text-left text-[12px] text-[#333333] hover:bg-[#F2FBFA]"
              >
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center border ${
                    currentVal === opt.value ? 'border-black bg-[#81D8D0]' : 'border-[#999999]'
                  }`}
                />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white">
      {/* Top Breadcrumb */}
      <div className="mx-auto max-w-[1440px] px-4 pt-6 md:px-10">
        <nav className="text-[11px] tracking-[0.06em] text-[#777777]">
          <Link to="/" className="hover:text-black">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/collections" className="hover:text-black">
            Jewellery
          </Link>
          {activeCategoryObj && (
            <>
              <span className="mx-2">/</span>
              <span className="text-black">{activeCategoryObj.name}</span>
            </>
          )}
        </nav>

        <div className="mt-6 border-b border-[#EFEFEF] pb-7 text-center">
          <h1 className="font-serif text-[38px] font-normal text-black md:text-[46px]">
            {pageTitle}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[13px] text-[#666666]">
            {activeCategoryObj?.description ||
              activeCollectionObj?.subtitle ||
              'Explore hallmarked fine jewellery crafted in 18K gold, platinum, and ethically sourced diamonds.'}
          </p>
        </div>

        {/* Mobile Filter Trigger */}
        <div className="flex items-center justify-between border-b border-[#EFEFEF] py-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 border border-black px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-black"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters {activeChips.length > 0 ? `(${activeChips.length})` : ''}
          </button>
          <select
            value={activeSort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="border-0 border-b border-[#D4D4D4] bg-transparent py-1.5 text-[12px] font-medium text-black focus:border-black focus:outline-none"
          >
            <option value="recommended">Recommended</option>
            <option value="newest">New Arrivals</option>
            <option value="price_desc">High to Low</option>
            <option value="price_asc">Low to High</option>
            <option value="popular">Most Viewed</option>
          </select>
        </div>

        {/* Desktop Horizontal Filter Bar (matching tiffany.co.in) */}
        <div
          className="hidden flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] py-3 md:flex"
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#888888]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter By:
            </span>
            {renderFilterMenu(
              'cat',
              'Category',
              categories.map((c) => ({ value: c.slug, label: c.name })),
              activeCategory,
              'category'
            )}
            {renderFilterMenu(
              'col',
              'Collection',
              collections.map((c) => ({ value: c.slug, label: c.name })),
              activeCollection,
              'collection'
            )}
            {renderFilterMenu(
              'metal',
              'Base Material',
              facets.metals.map((m) => ({ value: m, label: m })),
              activeMetal,
              'metal'
            )}
            {renderFilterMenu(
              'stone',
              'Stone Type',
              facets.stones.map((s) => ({ value: s, label: s })),
              activeStone,
              'stone'
            )}
            {renderFilterMenu(
              'price',
              'Price',
              [
                { value: '150000', label: 'Under ₹1,50,000' },
                { value: '300000', label: 'Under ₹3,00,000' },
                { value: '500000', label: 'Under ₹5,00,000' },
                { value: '1000000', label: 'Under ₹10,00,000' },
              ],
              activeMaxPrice,
              'max_price'
            )}
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => updateParam(chip.key, '')}
                className="inline-flex items-center gap-1.5 border border-[#81D8D0] bg-[#F2FBFA] px-3 py-1 text-[11px] text-black hover:bg-[#81D8D0]"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-2 text-[11px] underline text-[#666666] hover:text-black"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Toolbar: Count | Sort By | 3 vs 4 column density toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 md:py-6">
          <p className="text-[12px] tracking-[0.04em] text-[#555555]">
            {loading ? 'Loading creations…' : `${count} ${count === 1 ? 'item' : 'items'}`}
          </p>

          <div className="hidden items-center gap-5 md:flex">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="text-[#666666]">Sort By:</span>
              <select
                value={activeSort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="border-0 border-b border-[#D4D4D4] bg-transparent py-1 pr-2 text-[12px] font-medium text-black focus:border-black focus:outline-none"
              >
                <option value="recommended">Recommendations</option>
                <option value="newest">New Arrivals</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="popular">Most Viewed</option>
              </select>
            </div>

            <div className="hidden items-center gap-1.5 border-l border-[#E5E5E5] pl-4 md:flex">
              <button
                type="button"
                onClick={() => setGridCols(3)}
                aria-label="3 column grid"
                className={`p-1.5 transition ${
                  gridCols === 3 ? 'text-black' : 'text-[#AAAAAA] hover:text-black'
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setGridCols(4)}
                aria-label="4 column grid"
                className={`p-1.5 transition ${
                  gridCols === 4 ? 'text-black' : 'text-[#AAAAAA] hover:text-black'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="my-10 border border-[#B81D3A] bg-[#FFF5F7] p-6 text-center">
            <p className="text-sm text-[#B81D3A]">{error}</p>
            <button type="button" onClick={fetchProducts} className="btn-luxury-outline mt-4">
              Try Again
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div
            className={`grid grid-cols-2 gap-x-5 gap-y-12 ${
              gridCols === 3 ? 'md:grid-cols-3' : 'md:grid-cols-3 lg:grid-cols-4'
            }`}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <div className="skeleton aspect-square w-full" />
                <div className="skeleton mx-auto mt-4 h-3 w-24" />
                <div className="skeleton mx-auto mt-2 h-3.5 w-40" />
                <div className="skeleton mx-auto mt-2 h-3 w-20" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="py-24 text-center">
            <div className="mx-auto mb-4 h-[2px] w-12 bg-[#81D8D0]" />
            <h2 className="font-serif text-3xl text-black">No Creations Found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#666666]">
              No pieces matched your current filter selection. Try adjusting your criteria or contact
              our Client Advisors for bespoke pieces.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <button type="button" onClick={clearAllFilters} className="btn-luxury-primary">
                Reset Filters
              </button>
              <Link to="/inquire" className="btn-luxury-outline">
                Ask an Advisor
              </Link>
            </div>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div
            className={`grid grid-cols-2 gap-x-3.5 gap-y-9 sm:gap-x-5 sm:gap-y-12 ${
              gridCols === 3 ? 'md:grid-cols-3' : 'md:grid-cols-3 lg:grid-cols-4'
            } md:gap-x-7 md:gap-y-14`}
          >
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-14 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateParam('page', String(p))}
                  className={`h-9 min-w-[36px] border text-[12px] transition ${
                    p === activePage
                      ? 'border-black bg-black text-white'
                      : 'border-[#D4D4D4] text-black hover:border-black'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        )}

        {/* Back to Top */}
        <div className="mt-16 flex justify-center">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#555555] transition hover:text-black"
          >
            Back to Top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile Filter Slide-Over Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end md:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-[100dvh] w-[88%] max-w-sm flex-col bg-white shadow-drawer animate-slide-in-right">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-4">
              <h2 className="font-serif text-[24px] text-black">Filter Creations</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-black">
                  Category
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateParam('category', '')}
                    className={`border px-3 py-1.5 text-[12px] ${
                      !activeCategory ? 'border-black bg-[#81D8D0] text-black' : 'border-[#D4D4D4] text-[#444444]'
                    }`}
                  >
                    All
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateParam('category', c.slug)}
                      className={`border px-3 py-1.5 text-[12px] ${
                        activeCategory === c.slug
                          ? 'border-black bg-[#81D8D0] text-black'
                          : 'border-[#D4D4D4] text-[#444444]'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-black">
                  Collection
                </p>
                <div className="flex flex-wrap gap-2">
                  {collections.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateParam('collection', activeCollection === c.slug ? '' : c.slug)}
                      className={`border px-3 py-1.5 text-[12px] ${
                        activeCollection === c.slug
                          ? 'border-black bg-[#81D8D0] text-black'
                          : 'border-[#D4D4D4] text-[#444444]'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-black">
                  Base Material
                </p>
                <div className="flex flex-wrap gap-2">
                  {facets.metals.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => updateParam('metal', activeMetal === m ? '' : m)}
                      className={`border px-3 py-1.5 text-[12px] ${
                        activeMetal === m ? 'border-black bg-[#81D8D0] text-black' : 'border-[#D4D4D4] text-[#444444]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-black">
                  Stone Type
                </p>
                <div className="flex flex-wrap gap-2">
                  {facets.stones.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateParam('stone', activeStone === s ? '' : s)}
                      className={`border px-3 py-1.5 text-[12px] ${
                        activeStone === s ? 'border-black bg-[#81D8D0] text-black' : 'border-[#D4D4D4] text-[#444444]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-black">
                  Price Range
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: '150000', label: 'Under ₹1.5L' },
                    { value: '300000', label: 'Under ₹3L' },
                    { value: '500000', label: 'Under ₹5L' },
                    { value: '1000000', label: 'Under ₹10L' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateParam('max_price', activeMaxPrice === opt.value ? '' : opt.value)}
                      className={`border px-3 py-1.5 text-[12px] ${
                        activeMaxPrice === opt.value
                          ? 'border-black bg-[#81D8D0] text-black'
                          : 'border-[#D4D4D4] text-[#444444]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 border-t border-[#EAEAEA] px-5 py-4 pb-safe">
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setMobileFiltersOpen(false);
                }}
                className="btn-luxury-outline flex-1 px-4"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-luxury-tiffany flex-1 px-4"
              >
                Show {count}
              </button>
            </div>
          </aside>
        </div>
      )}

      <Footer
        breadcrumb={[
          { label: 'Home', to: '/' },
          { label: 'Jewellery', to: '/collections' },
          ...(activeCategoryObj ? [{ label: activeCategoryObj.name }] : []),
        ]}
      />
    </div>
  );
};
