import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Gift,
  Heart,
  MapPin,
  Minus,
  Play,
  Plus,
  Share2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { formatINR, optimizeMediaUrl } from '../lib/format';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { Footer } from '../components/Footer';
import { InquiryModal } from '../components/InquiryModal';
import { ProductCard } from '../components/ProductCard';
import { SizeGuideDrawer } from '../components/SizeGuideDrawer';
import type { ProductDetail, ProductListItem } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem, hasItem } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [related, setRelated] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('OS');
  const [openAccordion, setOpenAccordion] = useState<string | null>('details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setSelectedMediaIdx(0);
    window.scrollTo({ top: 0 });
    api
      .get<{ product: ProductDetail; related: ProductListItem[] }>(`/products/${slug}/`)
      .then((res) => {
        const p = res.data.product;
        setProduct(p);
        setRelated(res.data.related || []);
        setWishlisted(p.is_wishlisted);
        const firstAvail = p.variants.find((v) => v.is_available && v.stock_quantity > 0);
        setSelectedSize(firstAvail?.size_label || p.variants[0]?.size_label || 'OS');
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Product not found.')))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToBag = () => {
    if (!product) return;
    if (hasItem(product.id, selectedSize)) {
      navigate('/cart');
      return;
    }
    const primaryImg = product.media.find((m) => m.media_type === 'image')?.url || '';
    const variant = product.variants.find((v) => v.size_label === selectedSize);
    const unitPrice = Number(variant?.price_override ?? product.price);
    addItem({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      collectionName: product.collection_name,
      price: unitPrice,
      imageUrl: primaryImg,
      sizeLabel: selectedSize,
      availableSizes: product.variants.filter((v) => v.is_available).map((v) => v.size_label),
    });
    toast.success('Added to your shopping bag.');
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Product link copied to clipboard.');
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to save pieces to your Wishlist.');
      navigate('/login');
      return;
    }
    try {
      const res = await api.post<{ wishlisted: boolean }>('/wishlist/', { product_id: product.id });
      setWishlisted(res.data.wishlisted);
      toast.success(res.data.wishlisted ? 'Saved to your Wishlist.' : 'Removed from your Wishlist.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 py-12 lg:grid-cols-12">
        <div className="skeleton aspect-square lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="font-serif text-4xl text-black">Creation Not Found</h1>
        <p className="mt-2 text-sm text-[#666666]">{error || 'This piece may no longer be available.'}</p>
        <Link to="/collections" className="btn-luxury-primary mt-8">
          Explore Jewellery
        </Link>
      </div>
    );
  }

  const activeMedia = product.media[selectedMediaIdx] || product.media[0];
  const alreadyInBag = hasItem(product.id, selectedSize);

  return (
    <div className="bg-white pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1380px] px-4 py-6 md:px-10 md:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          {/* Left Column (~60%): Vertical Thumbnail Strip (horizontal under image on mobile) */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4 lg:col-span-7">
            <div className="flex snap-x gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-[88px] sm:flex-col sm:gap-3 sm:overflow-visible sm:pb-0">
              {product.media.map((m, idx) => (
                <button
                  key={m.id ?? idx}
                  type="button"
                  onClick={() => setSelectedMediaIdx(idx)}
                  className={`relative aspect-square w-16 shrink-0 snap-start overflow-hidden border bg-[#F7F7F7] sm:w-full ${
                    idx === selectedMediaIdx ? 'border-black' : 'border-[#E5E5E5] hover:border-[#999999]'
                  }`}
                >
                  {m.media_type === 'video' ? (
                    <div className="flex h-full w-full items-center justify-center bg-black text-white">
                      <Play className="h-5 w-5 fill-white" />
                    </div>
                  ) : (
                    <img
                      src={optimizeMediaUrl(m.url, 220)}
                      alt={m.alt_text || product.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="relative flex-1 overflow-hidden bg-[#F7F7F7]">
              <div className="aspect-square w-full">
                {activeMedia?.media_type === 'video' ? (
                  <video
                    src={activeMedia.url}
                    controls
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={optimizeMediaUrl(activeMedia?.url, 1200)}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right Column (~40%): Metadata, Size Selector, CTAs, Accordions */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex items-center justify-between">
              {product.collection_name ? (
                <Link
                  to={`/collections?collection=${product.collection_slug}`}
                  className="border-b border-black pb-0.5 text-[12px] tracking-[0.06em] text-black hover:border-[#81D8D0]"
                >
                  {product.collection_name}
                </Link>
              ) : (
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#777777]">
                  {product.category_name}
                </span>
              )}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="p-1 text-black hover:opacity-60"
                >
                  <Share2 className="h-[18px] w-[18px] stroke-[1.4]" />
                </button>
                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label="Toggle wishlist"
                  className="p-1 text-black hover:opacity-60"
                >
                  <Heart
                    className={`h-[19px] w-[19px] stroke-[1.4] ${
                      wishlisted ? 'fill-[#81D8D0]' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <h1 className="mt-4 font-serif text-[28px] font-normal leading-snug text-black sm:text-[32px] md:text-[36px]">
              {product.name}
            </h1>
            <p className="mt-1 text-[11px] tracking-[0.12em] text-[#888888]">SKU: {product.sku}</p>

            {/* Size Selector (square cells with Tiffany Blue active & diagonal strikethrough OOS) */}
            {product.variants.length > 0 && (
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-black">
                    Size: <span className="font-normal">{selectedSize}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="border-b border-black pb-0.5 text-[11px] text-[#444444] hover:text-black"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const disabled = !v.is_available || v.stock_quantity <= 0;
                    const active = selectedSize === v.size_label;
                    return (
                      <button
                        key={v.size_label}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedSize(v.size_label)}
                        className={`min-w-[54px] border px-3 py-2.5 text-[12px] transition ${
                          disabled
                            ? 'size-strike cursor-not-allowed border-[#DCDCDC]'
                            : active
                            ? 'border-black bg-[#81D8D0] font-medium text-black'
                            : 'border-[#CCCCCC] bg-white text-black hover:border-black'
                        }`}
                      >
                        {v.size_label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary CTA: Split MRP | Add To Bag (matching tiffany.co.in) */}
            <div className="mt-8 space-y-3">
              {product.is_inquiry_only ? (
                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="btn-luxury-primary w-full justify-between px-6"
                >
                  <span>Price Upon Request</span>
                  <span>Request Quote</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="flex w-full items-center justify-between bg-black px-6 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-white transition hover:bg-[#222222]"
                >
                  <span>MRP: {formatINR(product.price)}</span>
                  <span className="border-l border-white/30 pl-5">
                    {alreadyInBag ? 'View Bag' : 'Add To Bag'}
                  </span>
                </button>
              )}
              <p className="text-[11px] text-[#777777]">Price inclusive of all taxes &amp; insured shipping</p>

              {/* Secondary Luxury Inquiry CTA */}
              <button
                type="button"
                onClick={() => setInquiryOpen(true)}
                className="btn-luxury-soft w-full"
              >
                Inquire / Contact a Client Advisor
              </button>

              <Link
                to="/stores"
                className="flex items-center justify-center gap-1.5 pt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-black hover:text-[#1C958F]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Find in Store
              </Link>
            </div>

            {/* Narrative Description */}
            <p className="mt-8 text-[14px] leading-relaxed text-[#444444]">
              {product.description || product.short_description}
            </p>

            {/* Expandable Accordions */}
            <div className="mt-8 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
              {/* PRODUCT DETAILS */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'details' ? null : 'details')}
                  className="flex w-full items-center justify-between py-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-black"
                >
                  <span>Product Details</span>
                  {openAccordion === 'details' ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </button>
                {openAccordion === 'details' && (
                  <ul className="space-y-1.5 pb-5 text-[13px] text-[#555555]">
                    <li>&bull; Base Material: {product.metal_type}</li>
                    <li>&bull; Gemstone: {product.stone_type}</li>
                    {product.diamond_carat && <li>&bull; Total Diamond Weight: {product.diamond_carat} ct</li>}
                    {product.metal_weight_grams && Number(product.metal_weight_grams) > 0 && (
                      <li>&bull; Approx. Metal Weight: {product.metal_weight_grams} g</li>
                    )}
                    <li>&bull; Country of Origin: {product.country_of_origin}</li>
                  </ul>
                )}
              </div>

              {/* ADDITIONAL INFO & BIS HALLMARK */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'info' ? null : 'info')}
                  className="flex w-full items-center justify-between py-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-black"
                >
                  <span>Additional Info &amp; Authenticity</span>
                  {openAccordion === 'info' ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </button>
                {openAccordion === 'info' && (
                  <div className="space-y-2 pb-5 text-[12px] leading-relaxed text-[#555555]">
                    <p>
                      <strong className="text-black">Hallmark Certification:</strong> {product.bis_hallmark}
                    </p>
                    <p>
                      <strong className="text-black">Package Contents:</strong> {product.package_contents}
                    </p>
                    <p>
                      <strong className="text-black">Delivery &amp; Returns:</strong> {product.delivery_info}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="btn-luxury-outline mt-6 w-full"
            >
              Size Guide
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Trust Strip (matching tiffany.co.in PDP) */}
      <section className="mt-12 border-y border-[#EFEFEF] bg-[#FAFAFA] py-14">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 text-center md:grid-cols-3">
          <div>
            <Truck className="mx-auto h-7 w-7 stroke-[1.2] text-black" />
            <h3 className="mt-3 font-serif text-[20px] text-black">
              Complimentary Shipping &amp; Returns
            </h3>
            <p className="mx-auto mt-1.5 max-w-xs text-[12px] leading-relaxed text-[#666666]">
              Every online order includes insured express delivery and easy 7-day returns.
            </p>
          </div>
          <div>
            <Gift className="mx-auto h-7 w-7 stroke-[1.2] text-[#1C958F]" />
            <h3 className="mt-3 font-serif text-[20px] text-black">The Signature Blue Box</h3>
            <p className="mx-auto mt-1.5 max-w-xs text-[12px] leading-relaxed text-[#666666]">
              Arrives elegantly wrapped in our robin&apos;s-egg blue box tied with a white satin ribbon.
            </p>
          </div>
          <div>
            <ShieldCheck className="mx-auto h-7 w-7 stroke-[1.2] text-black" />
            <h3 className="mt-3 font-serif text-[20px] text-black">Certified &amp; Hallmarked</h3>
            <p className="mx-auto mt-1.5 max-w-xs text-[12px] leading-relaxed text-[#666666]">
              Responsibly sourced diamonds accompanied by BIS hallmark &amp; authenticity dossiers.
            </p>
          </div>
        </div>
      </section>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1380px] px-4 py-16 md:px-10">
          <h2 className="mb-10 text-center font-serif text-[32px] font-normal text-black">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideDrawer
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        categoryName={product.category_name}
      />

      <InquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        product={{ id: product.id, name: product.name, sku: product.sku }}
      />

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E5E5E5] bg-white/95 px-4 pt-3 pb-safe backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] uppercase tracking-[0.12em] text-[#777777]">
              {product.is_inquiry_only ? 'Bespoke' : `Size ${selectedSize}`}
            </p>
            <p className="text-[14px] font-semibold text-black">
              {product.is_inquiry_only ? 'On Request' : formatINR(product.price)}
            </p>
          </div>
          {product.is_inquiry_only ? (
            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              className="btn-luxury-primary flex-1 py-3"
            >
              Request Quote
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddToBag}
              className="btn-luxury-primary flex-1 py-3"
            >
              {alreadyInBag ? 'View Bag' : 'Add To Bag'}
            </button>
          )}
        </div>
      </div>

      <Footer
        breadcrumb={[
          { label: 'Home', to: '/' },
          { label: product.category_name, to: `/collections?category=${product.category_slug}` },
          { label: product.name },
        ]}
      />
    </div>
  );
};
