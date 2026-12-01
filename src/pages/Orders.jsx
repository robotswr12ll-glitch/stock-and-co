import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, PackageOpen, Sun } from 'lucide-react';
import Logo from '../components/Logo';
import { useTheme } from '../context/ThemeContext';
import { loadJSON } from '../utils/storage';
import { handleImageError } from '../utils/product';
import { formatCurrency, formatDateTime } from '../utils/format';

const ORDERS_KEY = 'stockco_orders';

/** Route "/orders" — customer order history, reverse-chronological. */
export default function Orders() {
  const { theme, toggleTheme } = useTheme();
  // Read once on mount; orders are stored newest-first.
  const orders = loadJSON(ORDERS_KEY, []);

  return (
    <div className="page-shell orders-page">
      <header className="app-header">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="text-lg font-bold tracking-tight">
              Stock &amp; Co
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="header-icon-button"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/" className="btn-secondary text-sm">
              <ArrowLeft size={15} />
              Back to Shop
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="page-title">Order History</h1>
        <p className="mt-1 text-sm text-muted">Your past orders, newest first.</p>

        {orders.length === 0 ? (
          <div className="card empty-state mt-8 flex flex-col items-center py-20 text-center">
            <PackageOpen size={40} className="text-muted" />
            <h2 className="mt-4 text-lg font-semibold">No orders yet</h2>
            <p className="mt-1 text-sm text-muted">
              When you place an order, it will show up here.
            </p>
            <Link to="/" className="btn-primary mt-5">
              Start Shopping
            </Link>
          </div>
        ) : (
          <ul className="mt-6 space-y-4">
            {orders.map((order) => (
              <li key={order.id} className="card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-semibold">{order.id}</span>
                    <span className="ml-3 text-sm text-muted">
                      {formatDateTime(order.timestamp)}
                    </span>
                  </div>
                  <span className="order-status">
                    Status: Completed
                  </span>
                </div>

                <ul className="divider-y mt-4">
                  {order.items.map((item) => (
                    <li key={item.productId} className="flex items-center gap-3 py-2 text-sm">
                      <img
                        src={item.imageUrl}
                        alt=""
                        onError={handleImageError}
                        className="h-9 w-9 rounded-md object-cover"
                      />
                      <span className="min-w-0 flex-1 truncate">{item.name}</span>
                      <span className="text-muted">×{item.quantity}</span>
                      <span className="font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex justify-end border-t border-divider pt-3">
                  <span className="text-sm text-muted">
                    Total:{' '}
                    <span className="text-base font-bold text-inherit">
                      {formatCurrency(order.total)}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
