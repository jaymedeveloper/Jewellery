import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Play } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api, getApiErrorMessage } from '../lib/api';
import { formatINR, optimizeMediaUrl } from '../lib/format';
import type { ProductListItem } from '../types';

interface ProductCardProps {
  product: ProductListItem;
  minimal?: boolean; // Homepage carousel mode (pure imagery + heart icon like tiffany.co.in)
  onWishlistChange?: (productId: number, wishlisted: boolean) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  minimal = false,
  onWishlistChange,
}) => {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [wishlisted, setWishlisted] = useState(product.is_wishlisted);
  const [toggling, setToggling] = useState(false);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please sign in to save pieces to your Wishlist.');
      navigate('/login');
      return;
    }
    if (toggling) return;
    setToggling(true);
    try {
      const res = await api.post<{ wishlisted: boolean }>('/wishlist/', {
        product_id: product.id,
      });
      setWishlisted(res.data.wishlisted);
      onWishlistChange?.(product.id, res.data.wishlisted);
      toast.success(
        res.data.wishlisted ? 'Saved to your Wishlist.' : 'Removed from your Wishlist.'
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setToggling(false);
    }
  };

  return (
    <article className="group relative flex flex-col bg-white">
      <Link to={`/product/${product.slug}`} className="relative block overflow-hidden bg-[#F7F7F7]">
        <div className="aspect-square w-full overflow-hidden">
          <img
            src={optimizeMediaUrl(product.primary_image, 700)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 z-10 p-1.5 text-black transition hover:scale-110"
        >
          <Heart
            className={`h-[18px] w-[18px] stroke-[1.4] ${
              wishlisted ? 'fill-[#81D8D0] stroke-black' : 'fill-white/70 stroke-black'
            }`}
          />
        </button>

        {/* Subtle Video Indicator if product has video */}
        {product.has_video && (
          <span
            title="Includes video showcase"
            className="absolute bottom-3 left-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
          >
            <Play className="h-3 w-3 fill-white" />
          </span>
        )}
      </Link>

      {!minimal && (
        <Link to={`/product/${product.slug}`} className="mt-4 flex flex-1 flex-col text-center">
          {product.collection_name && (
            <span className="text-[12px] font-medium tracking-[0.04em] text-black">
              {product.collection_name}
            </span>
          )}
          <h3 className="mt-1 line-clamp-2 font-sans text-[13px] font-normal leading-snug text-[#444444] transition group-hover:text-black">
            {product.name}
          </h3>
          <p className="mt-auto pt-2 text-[13px] font-normal text-black">
            {product.is_inquiry_only ? 'Price Upon Request' : formatINR(product.price)}
          </p>
        </Link>
      )}
    </article>
  );
};
