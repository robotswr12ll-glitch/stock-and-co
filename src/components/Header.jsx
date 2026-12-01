import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Package, Search, ShoppingCart, Sun } from 'lucide-react';
import Logo from './Logo';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useProducts } from '../context/ProductContext';
import { effectivePrice, handleImageError } from '../utils/product';
import { formatCurrency } from '../utils/format';

/**
 * Sticky shop header: logo, live search with suggestion dropdown,
 * Orders link, theme toggle, subtle Admin link, and cart button with badge.
 */
export default function Header({ searchQuery, onSearchChange, onSelectProduct, onCartOpen }) {
  const { theme, toggleTheme } = useTheme();
  const { itemCount } = useCart();
  const { products } = useProducts();
  const [searchFocused, setSearchFocused] = useState(false);

  // Top suggestions for the dropdown while typing.
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      .slice(0, 6);
  }, [products, searchQuery]);

  const showSuggestions = searchFocused && suggestions.length > 0;

  return (
    <header className="app-header">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <Logo size={34} />
          <span className="hidden text-lg font-bold tracking-tight sm:inline">
            Stock &amp; Co
          </span>
        </Link>

        {/* Search with suggestions */}
        <div className="relative mx-auto w-full max-w-xl">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            // Delayed blur lets a suggestion click register before the dropdown closes.
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            placeholder="Search products…"
            className="input search-input pl-9"
            aria-label="Search products"
          />
          {showSuggestions && (
            <ul className="card absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto p-1 shadow-sm">
              {suggestions.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="suggestion-button flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectProduct(p);
                    }}
                  >
                    <img
                      src={p.imageUrl}
                      alt=""
                      onError={handleImageError}
                      className="h-9 w-9 rounded-md object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.name}</span>
                      <span className="block text-xs text-muted">{p.category}</span>
                    </span>
                    <span className="text-sm font-semibold">
                      {formatCurrency(effectivePrice(p))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right-side actions */}
        <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            to="/orders"
            className="header-link hidden sm:inline-flex"
          >
            <Package size={16} />
            Orders
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="header-icon-button"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link
            to="/admin"
            className="admin-label"
          >
            Admin
          </Link>
          <button
            type="button"
            onClick={onCartOpen}
            aria-label="Open cart"
            className="header-icon-button relative"
          >
            <ShoppingCart size={20} />
            {itemCount > 0 && (
              <span className="cart-count absolute -right-1 -top-1">
                {itemCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
