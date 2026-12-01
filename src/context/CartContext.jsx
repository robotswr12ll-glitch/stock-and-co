import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';

const STORAGE_KEY = 'stockco_cart';
const CartContext = createContext(null);

/**
 * Cart state. Items are { productId, quantity }; product details are resolved
 * against ProductContext at render time, so prices/discounts are always fresh.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => loadJSON(STORAGE_KEY, []));

  useEffect(() => {
    saveJSON(STORAGE_KEY, items);
  }, [items]);

  /** Add `qty` units of a product, capped at the available stock. */
  const addToCart = (productId, qty = 1, maxQty = Infinity) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      const current = existing ? existing.quantity : 0;
      const next = Math.min(current + qty, maxQty);
      if (next <= current) return prev; // already at stock limit
      if (existing) {
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: next } : i));
      }
      return [...prev, { productId, quantity: next }];
    });
  };

  /** Set an absolute quantity; dropping to 0 removes the line item. */
  const setQuantity = (productId, qty, maxQty = Infinity) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(qty, maxQty) } : i
      );
    });
  };

  const removeItem = (productId) =>
    setItems((prev) => prev.filter((i) => i.productId !== productId));

  const clearCart = () => setItems([]);

  /** Total unit count across all line items (drives the header badge). */
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value = { items, itemCount, addToCart, setQuantity, removeItem, clearCart };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
