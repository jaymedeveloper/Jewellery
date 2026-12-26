import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem } from '../types';

const STORAGE_KEY = 'yn_shopping_bag_v1';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateQuantity: (productId: number, sizeLabel: string, qty: number) => void;
  updateSize: (productId: number, oldSize: string, newSize: string) => void;
  removeItem: (productId: number, sizeLabel: string) => void;
  clearCart: () => void;
  hasItem: (productId: number, sizeLabel?: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [items]);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === item.productId && i.sizeLabel === item.sizeLabel
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + qty) };
        return next;
      }
      return [...prev, { ...item, quantity: qty }];
    });
  }, []);

  const updateQuantity = useCallback((productId: number, sizeLabel: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.productId === productId && i.sizeLabel === sizeLabel))
        : prev.map((i) =>
            i.productId === productId && i.sizeLabel === sizeLabel
              ? { ...i, quantity: Math.min(20, qty) }
              : i
          )
    );
  }, []);

  const updateSize = useCallback((productId: number, oldSize: string, newSize: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.sizeLabel === oldSize ? { ...i, sizeLabel: newSize } : i
      )
    );
  }, []);

  const removeItem = useCallback((productId: number, sizeLabel: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.sizeLabel === sizeLabel))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const hasItem = useCallback(
    (productId: number, sizeLabel?: string) =>
      items.some(
        (i) => i.productId === productId && (sizeLabel === undefined || i.sizeLabel === sizeLabel)
      ),
    [items]
  );

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        addItem,
        updateQuantity,
        updateSize,
        removeItem,
        clearCart,
        hasItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
