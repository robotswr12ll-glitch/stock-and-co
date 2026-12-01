import { createContext, useContext, useEffect, useState } from 'react';
import { seedProducts } from '../data/seedProducts';
import { buildImageUrl } from '../utils/product';
import { loadJSON, saveJSON } from '../utils/storage';

const STORAGE_KEY = 'stockco_products';
const ProductContext = createContext(null);

/**
 * Product catalog state. Seeds 25 products into localStorage on first load;
 * every mutation (add/edit/delete/restock/checkout) persists automatically.
 */
export function ProductProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const stored = loadJSON(STORAGE_KEY, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored.map((product) => {
        const needsImageMigration =
          product.imageUrl?.includes('source.unsplash.com') ||
          product.imageUrl?.includes('photo-1604503468506-a8da13d82791');
        return needsImageMigration
          ? { ...product, imageUrl: buildImageUrl(product.name) }
          : product;
      });
    }
    const seeded = seedProducts();
    saveJSON(STORAGE_KEY, seeded);
    return seeded;
  });

  useEffect(() => {
    saveJSON(STORAGE_KEY, products);
  }, [products]);

  const addProduct = (product) => setProducts((prev) => [product, ...prev]);

  const updateProduct = (id, updates) =>
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));

  const deleteProduct = (id) =>
    setProducts((prev) => prev.filter((p) => p.id !== id));

  /** Quick restock: add `amount` units to a product's quantity. */
  const restock = (id, amount = 10) =>
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity: p.quantity + amount } : p))
    );

  /** Decrement quantities after checkout, never dropping below zero. */
  const decrementStock = (items) =>
    setProducts((prev) =>
      prev.map((p) => {
        const item = items.find((i) => i.productId === p.id);
        return item ? { ...p, quantity: Math.max(0, p.quantity - item.quantity) } : p;
      })
    );

  const value = { products, addProduct, updateProduct, deleteProduct, restock, decrementStock };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProducts must be used within a ProductProvider');
  return ctx;
}
