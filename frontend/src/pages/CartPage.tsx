import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, Share2, ShoppingBag, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { formatINR, optimizeMediaUrl } from '../lib/format';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { Footer } from '../components/Footer';
import type { OrderRecord } from '../types';

export const CartPage: React.FC = () => {
  const { items, subtotal, totalCount, updateQuantity, updateSize, removeItem, clearCart } = useCart();
  const toast = useToast();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    address_line: '',
    city: '',
    state: '',
    postal_code: '',
    gift_wrap: true,
    gift_message: '',
    payment_mode: 'request' as 'request' | 'cod',
  });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ order: OrderRecord; message: string }>('/orders/', {
        ...form,
        items: items.map((i) => ({
          product_id: i.productId,
          size_label: i.sizeLabel,
          quantity: i.quantity,
        })),
      });
      setPlacedOrder(res.data.order);
      clearCart();
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleShareBag = async () => {
    const names = items.map((i) => `${i.name} (${i.sizeLabel})`).join(', ');
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`My Wishlist Bag: ${names} — ${window.location.href}`);
      toast.success('Shopping bag summary copied to clipboard.');
    }
  };

  if (placedOrder) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#1C958F]" />
          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-[#1C958F]">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-serif text-4xl text-black">Thank You, {placedOrder.customer_name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">
            Your order request <strong className="text-black">{placedOrder.order_number}</strong> for{' '}
            <strong className="text-black">{formatINR(placedOrder.total_amount)}</strong> has been
            sent to our Admin &amp; Client Advisory team. We will confirm dispatch shortly.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link to="/collections" className="btn-luxury-primary">
              Continue Exploring
            </Link>
            <Link to="/" className="btn-luxury-outline">
              Return Home
            </Link>
          </div>
        </div>
        <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Order Confirmation' }]} />
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-10">
        <h1 className="mb-8 text-center font-serif text-[38px] font-normal text-black">
          Shopping Bag
        </h1>

        {items.length === 0 ? (
          <div className="border border-[#81D8D0] px-6 py-20 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 stroke-[1.2] text-[#81D8D0]" />
            <h2 className="mt-4 font-serif text-2xl text-black">Your Bag Is Currently Empty</h2>
            <p className="mt-2 text-sm text-[#666666]">
              Explore timeless diamond, gold, and platinum creations crafted for life&apos;s finest moments.
            </p>
            <Link to="/collections" className="btn-luxury-primary mt-7">
              Shop Fine Jewellery
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Tiffany-Blue-Bordered Bag Items Card */}
            <div className="space-y-4 lg:col-span-8">
              <div className="divide-y divide-[#E5F4F2] border border-[#81D8D0] bg-white p-4 sm:p-6">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.sizeLabel}`}
                    className="flex flex-row items-start gap-3.5 py-4 first:pt-0 last:pb-0 sm:items-center sm:gap-5 sm:py-5"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="h-24 w-24 shrink-0 overflow-hidden bg-[#F7F7F7] sm:h-28 sm:w-28"
                    >
                      <img
                        src={optimizeMediaUrl(item.imageUrl, 300)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2 sm:gap-4">
                        <div className="min-w-0">
                          {item.collectionName && (
                            <p className="text-[10px] uppercase tracking-[0.14em] text-[#777777] sm:text-[11px]">
                              {item.collectionName}
                            </p>
                          )}
                          <Link
                            to={`/product/${item.slug}`}
                            className="line-clamp-2 font-serif text-[17px] leading-snug text-black hover:text-[#1C958F] sm:text-[20px]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-[#888888]">SKU: {item.sku}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.sizeLabel)}
                          aria-label="Remove item"
                          className="p-1 text-[#777777] hover:text-black"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          {item.availableSizes.length > 1 && (
                            <select
                              value={item.sizeLabel}
                              onChange={(e) => updateSize(item.productId, item.sizeLabel, e.target.value)}
                              className="border border-[#CCCCCC] bg-white px-2.5 py-1 text-[12px]"
                            >
                              {item.availableSizes.map((s) => (
                                <option key={s} value={s}>
                                  Size: {s}
                                </option>
                              ))}
                            </select>
                          )}
                          <div className="inline-flex items-center border border-[#CCCCCC]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.sizeLabel, item.quantity - 1)
                              }
                              className="px-2.5 py-1 text-black hover:bg-[#F5F5F5]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[28px] text-center text-[12px] font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.sizeLabel, item.quantity + 1)
                              }
                              className="px-2.5 py-1 text-black hover:bg-[#F5F5F5]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[15px] font-medium text-black">
                          {formatINR(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Inline Checkout Form */}
              {checkoutOpen && (
                <form
                  onSubmit={handlePlaceOrder}
                  className="space-y-5 border border-black bg-[#FAFAFA] p-6 md:p-8 animate-fade-in"
                >
                  <h2 className="font-serif text-[26px] text-black">Delivery &amp; Order Details</h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      placeholder="Full Name *"
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      className="input-luxury-box"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="Phone / WhatsApp *"
                      value={form.customer_phone}
                      onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                      className="input-luxury-box"
                    />
                  </div>
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                    className="input-luxury-box"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Shipping Address *"
                    value={form.address_line}
                    onChange={(e) => setForm({ ...form, address_line: e.target.value })}
                    className="input-luxury-box"
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      required
                      type="text"
                      placeholder="City *"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="input-luxury-box"
                    />
                    <input
                      required
                      type="text"
                      placeholder="State *"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="input-luxury-box"
                    />
                    <input
                      required
                      type="text"
                      placeholder="PIN Code *"
                      value={form.postal_code}
                      onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                      className="input-luxury-box"
                    />
                  </div>

                  <div className="space-y-3 border-t border-[#E5E5E5] pt-4">
                    <label className="flex items-center gap-2.5 text-[13px] text-black">
                      <input
                        type="checkbox"
                        checked={form.gift_wrap}
                        onChange={(e) => setForm({ ...form, gift_wrap: e.target.checked })}
                        className="h-4 w-4 accent-black"
                      />
                      Include complimentary Signature Blue Box &amp; satin ribbon wrapping
                    </label>
                    <input
                      type="text"
                      placeholder="Optional gift card message..."
                      value={form.gift_message}
                      onChange={(e) => setForm({ ...form, gift_message: e.target.value })}
                      className="input-luxury-box"
                    />
                    <div className="flex flex-wrap gap-6 pt-2 text-[13px]">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          checked={form.payment_mode === 'request'}
                          onChange={() => setForm({ ...form, payment_mode: 'request' })}
                          className="accent-black"
                        />
                        Order Request (Advisor Confirmation)
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          checked={form.payment_mode === 'cod'}
                          onChange={() => setForm({ ...form, payment_mode: 'cod' })}
                          className="accent-black"
                        />
                        Pay on Delivery / In Boutique
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-luxury-primary w-full"
                  >
                    {submitting ? 'Placing Order…' : `Confirm Order · ${formatINR(subtotal)}`}
                  </button>
                </form>
              )}
            </div>

            {/* Right: Tiffany-Blue-Bordered Price Summary Card */}
            <aside className="lg:col-span-4">
              <div className="sticky top-40 border border-[#81D8D0] bg-white p-6">
                <h2 className="border-b border-[#EFEFEF] pb-3 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-black">
                  Price Summary ({totalCount} {totalCount === 1 ? 'Item' : 'Items'})
                </h2>
                <div className="mt-4 space-y-3 text-[13px]">
                  <div className="flex justify-between text-[#555555]">
                    <span>Total MRP</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#555555]">
                    <span>Insured Shipping</span>
                    <span className="text-[#1C958F]">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-[#555555]">
                    <span>Signature Blue Box</span>
                    <span className="text-[#1C958F]">Complimentary</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E5E5] pt-3 text-[15px] font-semibold text-black">
                    <span>Total</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <p className="text-[11px] text-[#777777]">Inclusive of GST &amp; all applicable taxes</p>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="btn-luxury-tiffany mt-6 w-full"
                >
                  {checkoutOpen ? 'Complete Details Left' : 'Checkout'}
                </button>

                <button
                  type="button"
                  onClick={handleShareBag}
                  className="btn-luxury-outline mt-3 flex w-full items-center justify-center gap-2"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Shopping Bag
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <Footer breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]} />
    </div>
  );
};
