import { useMemo, useState } from 'react';
import { SearchX } from 'lucide-react';
import Header from '../components/Header';
import FiltersBar from '../components/FiltersBar';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import CartDrawer from '../components/CartDrawer';
import CheckoutModal from '../components/CheckoutModal';
import { useProducts } from '../context/ProductContext';
import { effectivePrice } from '../utils/product';

/** Route "/" — the customer-facing shop. */
export default function Shop() {
  const { products } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Filter (search + category) then sort, derived from live product data.
  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      const matchesCategory = category === 'All' || p.category === category;
      return matchesSearch && matchesCategory;
    });

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
        break;
      case 'name-asc':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break; // "featured" keeps catalog order
    }
    return list;
  }, [products, searchQuery, category, sort]);

  const clearFilters = () => {
    setSearchQuery('');
    setCategory('All');
    setSort('featured');
  };

  return (
    <div className="page-shell shop-page">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectProduct={setSelectedProduct}
        onCartOpen={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <FiltersBar
          category={category}
          onCategoryChange={setCategory}
          sort={sort}
          onSortChange={setSort}
          shown={visibleProducts.length}
          total={products.length}
        />

        {visibleProducts.length === 0 ? (
          <div className="card empty-state flex flex-col items-center py-20 text-center">
            <SearchX size={40} className="text-muted" />
            <h2 className="mt-4 text-lg font-semibold">No products match your search</h2>
            <p className="mt-1 text-sm text-muted">
              Try a different keyword or clear the filters below.
            </p>
            <button type="button" onClick={clearFilters} className="btn-primary mt-5">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((p, index) => (
              <ProductCard
                key={p.id}
                product={p}
                onSelect={setSelectedProduct}
                style={{ animationDelay: `${Math.min(index * 30, 570)}ms` }}
              />
            ))}
          </div>
        )}
      </main>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
}
