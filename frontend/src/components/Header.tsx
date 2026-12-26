import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBrand } from '../contexts/BrandContext';
import { useCart } from '../contexts/CartContext';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onOpenConcierge: () => void;
}

const NAV_ITEMS = [
  { key: 'gifts', label: 'Gifts', to: '/collections?featured=true' },
  { key: 'jewelry', label: 'Jewelry', to: '/collections' },
  { key: 'celebration', label: 'Love & Celebration', to: '/collections?category=rings' },
  { key: 'home', label: 'Home & Gifts', to: '/collections?category=home-and-gifts' },
  { key: 'collections', label: 'Collections', to: '/collections?new_arrival=true' },
];

export const Header: React.FC<HeaderProps> = ({ onOpenConcierge }) => {
  const { brand, categories, collections } = useBrand();
  const { totalCount } = useCart();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setHoveredMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/collections?search=${encodeURIComponent(q)}` : '/collections');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_0_0_#efefef]">
      {/* Top Tiffany Blue Announcement Bar */}
      {brand.announcement_enabled && (
        <div
          className="flex min-h-[34px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3 py-1.5 text-center text-[10px] font-normal leading-snug tracking-[0.04em] text-black sm:text-[11px] md:text-[12px] md:tracking-[0.06em]"
          style={{ backgroundColor: brand.accent_color || '#81D8D0' }}
        >
          <span>{brand.announcement_text}</span>
          {brand.announcement_link_label && (
            <Link
              to={brand.announcement_link_url || '/collections'}
              className="whitespace-nowrap border-b border-black pb-[1px] font-medium transition hover:opacity-70"
            >
              {brand.announcement_link_label}
            </Link>
          )}
        </div>
      )}

      {/* Main 3-Zone Header Bar (collision-free on 320px+ phones) */}
      <div className="mx-auto grid h-[60px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-5 md:h-[78px] md:px-8">
        {/* Left Utilities */}
        <div className="flex items-center gap-2 sm:gap-4 md:gap-5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="-ml-1 flex h-10 w-10 items-center justify-center text-black transition hover:opacity-60 lg:hidden"
          >
            <Menu className="h-5 w-5 stroke-[1.4]" />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search jewellery"
            className="flex h-9 w-9 items-center justify-center text-black transition hover:opacity-60 sm:h-auto sm:w-auto sm:p-1"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.4]" />
          </button>

          <Link
            to="/stores"
            aria-label="Find a boutique"
            className="hidden p-1 text-black transition hover:opacity-60 sm:inline-flex"
          >
            <MapPin className="h-[18px] w-[18px] stroke-[1.4]" />
          </Link>

          <button
            type="button"
            onClick={onOpenConcierge}
            className="hidden items-center gap-1.5 text-[12px] tracking-[0.04em] text-black transition hover:opacity-60 lg:inline-flex"
          >
            <Bell className="h-[16px] w-[16px] stroke-[1.4]" />
            <span>Client Care</span>
          </button>
        </div>

        {/* Center Logo Wordmark */}
        <Link
          to="/"
          className="justify-self-center px-2 transition hover:opacity-80"
          aria-label={`${brand.brand_name} Home`}
        >
          <BrandLogo compact={false} className="hidden md:inline-flex" />
          <BrandLogo compact className="inline-flex md:hidden" />
        </Link>

        {/* Right Utilities */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-3.5 md:gap-5">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 border border-[#81D8D0] bg-[#F2FBFA] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-black transition hover:bg-[#81D8D0] md:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            to={isAuthenticated ? '/account' : '/login'}
            aria-label="Account"
            className="hidden items-center gap-1.5 text-[12px] tracking-[0.04em] text-black transition hover:opacity-60 md:inline-flex"
          >
            <User className="h-[18px] w-[18px] stroke-[1.4]" />
            <span className="hidden xl:inline">
              {isAuthenticated ? user?.first_name || 'Account' : 'My Account'}
            </span>
          </Link>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="flex h-9 w-9 items-center justify-center text-black transition hover:opacity-60 sm:h-auto sm:w-auto sm:p-1"
          >
            <Heart className="h-[18px] w-[18px] stroke-[1.4]" />
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping Bag"
            className="relative flex h-9 min-w-[36px] items-center justify-center gap-1 text-black transition hover:opacity-60 sm:h-auto sm:min-w-0 sm:p-1"
          >
            <ShoppingBag className="h-[18px] w-[18px] stroke-[1.4]" />
            {totalCount > 0 && (
              <span
                className="flex h-[16px] min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold text-black"
                style={{ backgroundColor: brand.accent_color || '#81D8D0' }}
              >
                {totalCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Centered Desktop Primary Nav Row */}
      <nav
        aria-label="Primary navigation"
        className="hidden justify-center border-t border-[#f3f3f3] lg:flex"
        onMouseLeave={() => setHoveredMenu(null)}
      >
        <ul className="flex items-center gap-9 py-1.5">
          {NAV_ITEMS.map((item) => (
            <li
              key={item.key}
              onMouseEnter={() => setHoveredMenu(item.key)}
              className="relative"
            >
              <Link
                to={item.to}
                className={`nav-underline ${hoveredMenu === item.key ? 'nav-underline-active' : ''}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/book-appointment" className="nav-underline">
              Book Appointment
            </Link>
          </li>
          <li>
            <Link to="/inquire" className="nav-underline">
              Inquire
            </Link>
          </li>
        </ul>

        {/* Full-Width Luxury Mega-Menu */}
        {hoveredMenu && (
          <div className="absolute left-0 right-0 top-full z-50 border-t border-[#EAEAEA] bg-white shadow-luxury animate-fade-in">
            <div className="mx-auto grid max-w-[1280px] grid-cols-12 gap-8 px-10 py-10">
              <div className="col-span-3">
                <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Shop by Category
                </p>
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        to={`/collections?category=${cat.slug}`}
                        className="transition hover:text-[#1C958F]"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                  <li className="pt-1">
                    <Link
                      to="/collections"
                      className="border-b border-black pb-0.5 text-[12px] font-medium"
                    >
                      Explore All Categories
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-3">
                <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Shop by Metal
                </p>
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  {['Rose Gold', 'Yellow Gold', 'White Gold', 'Platinum', 'Sterling Silver'].map(
                    (metal) => (
                      <li key={metal}>
                        <Link
                          to={`/collections?metal=${encodeURIComponent(metal)}`}
                          className="transition hover:text-[#1C958F]"
                        >
                          {metal}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="col-span-3">
                <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Featured Collections
                </p>
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  {collections.map((col) => (
                    <li key={col.id}>
                      <Link
                        to={`/collections?collection=${col.slug}`}
                        className="transition hover:text-[#1C958F]"
                      >
                        {col.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-3">
                <Link to="/collections?featured=true" className="group block overflow-hidden">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#f5f5f5]">
                    <img
                      src={
                        hoveredMenu === 'gifts'
                          ? '/images/gift_box_editorial.jpg'
                          : hoveredMenu === 'celebration'
                          ? '/images/prod_bridal_set.jpg'
                          : '/images/editorial_for_her.jpg'
                      }
                      alt="Featured Edit"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 font-serif text-[17px] text-black">
                    {hoveredMenu === 'gifts' ? 'The Art of Gifting' : 'Signature Icons'}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-[#666666] group-hover:text-black">
                    Discover More &rsaquo;
                  </p>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Search Overlay (Top Full-Width like tiffany.co.in) */}
      {searchOpen && (
        <div className="border-t border-[#E5E5E5] bg-white shadow-luxury animate-fade-in">
          <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6 sm:py-8">
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex flex-1 items-center gap-3">
                <Search className="h-5 w-5 shrink-0 text-[#666666]" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${brand.brand_name}...`}
                  className="input-luxury-line flex-1"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 text-[#666666] hover:text-black sm:hidden"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button type="submit" className="btn-luxury-primary w-full py-2.5 sm:w-auto">
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="hidden p-2 text-[#666666] hover:text-black sm:block"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </form>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#555555] sm:mt-6 sm:gap-x-8">
              <span className="w-full text-[10px] font-medium uppercase tracking-[0.18em] text-[#888888] sm:w-auto">
                Discover
              </span>
              <Link to="/collections?category=necklaces-and-pendants" className="hover:text-black">
                Necklaces &amp; Pendants
              </Link>
              <Link to="/collections?category=rings" className="hover:text-black">
                Engagement &amp; Rings
              </Link>
              <Link to="/collections?featured=true" className="hover:text-black">
                Signature Gifts
              </Link>
              <Link to="/stores" className="hover:text-black">
                Boutique Locator
              </Link>
              <Link to="/inquire" className="hover:text-black">
                Request Bespoke Quote
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex h-[100dvh] w-[88%] max-w-sm flex-col bg-white shadow-drawer animate-slide-in-left">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-4">
              <BrandLogo compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 border-b border-[#EFEFEF] px-5 py-3"
            >
              <Search className="h-4 w-4 shrink-0 text-[#777777]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rings, pendants, gold..."
                className="w-full border-0 bg-transparent py-1 text-sm text-black placeholder-[#8A8A8A] focus:outline-none"
              />
            </form>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.key}
                    to={item.to}
                    className="flex items-center justify-between border-b border-[#F2F2F2] py-3.5 font-serif text-[21px] text-black"
                  >
                    <span>{item.label}</span>
                    <span className="text-sm text-[#999999]">&rsaquo;</span>
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#888888]">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/collections?category=${cat.slug}`}
                      className="border border-[#ECECEC] px-3 py-2 text-[12px] text-[#333333] active:border-[#81D8D0] active:bg-[#F2FBFA]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#EFEFEF] pt-5 text-[14px] text-[#333333]">
                <Link to="/book-appointment" className="block py-1">
                  Book an Appointment
                </Link>
                <Link to="/inquire" className="block py-1">
                  Send an Inquiry
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenConcierge();
                  }}
                  className="block w-full py-1 text-left"
                >
                  Client Care &amp; Concierge
                </button>
                <Link to="/stores" className="block py-1">
                  Boutique Locator
                </Link>
                <Link to="/wishlist" className="block py-1">
                  Wishlist
                </Link>
                <Link to={isAuthenticated ? '/account' : '/login'} className="block py-1 font-medium text-black">
                  {isAuthenticated ? `Account (${user?.first_name || 'Profile'})` : 'Sign In / Register'}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="mt-2 inline-flex items-center gap-2 border border-[#81D8D0] bg-[#F2FBFA] px-3.5 py-2 text-[12px] font-medium uppercase tracking-[0.12em] text-black"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#0F6F6B]" />
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};
