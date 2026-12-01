import { useMemo } from 'react';
import { Trash2, X } from 'lucide-react';
import QuantityStepper from './QuantityStepper';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import { effectivePrice, handleImageError } from '../utils/product';
import { formatCurrency } from '../utils/format';

/**
 * Cart drawer sliding in from the right. Items resolve against ProductContext,
 * so lines for products deleted in the admin panel are silently skipped.
 */
export default function CartDrawer({ open, onClose, onCheckout }) {
  const { items, setQuantity, removeItem } = useCart();
  const { products } = useProducts();

  // Join cart items with live product data.
  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter(Boolean),
    [items, products]
  );

  const subtotal = lines.reduce((sum, l) => sum + effectivePrice(l.product) * l.quantity, 0);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`cart-backdrop z-40 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        className={`cart-panel fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Shopping cart"
      >
        <div className="cart-panel-header flex items-center justify-between px-5 py-4">
          <h2 className="text-lg font-semibold">Your Cart</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="header-icon-button"
          >
            <X size={18} />
          </button>
        </div>

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted">
              Your cart is empty. Add something tasty!
            </p>
          ) : (
            <ul className="space-y-4">
              {lines.map(({ product, quantity }) => {
                const unit = effectivePrice(product);
                return (
                  <li key={product.id} className="cart-line flex gap-3">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      onError={handleImageError}
                      className="h-16 w-16 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted">{formatCurrency(unit)} each</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <QuantityStepper
                          value={quantity}
                          min={0}
                          max={product.quantity}
                          onChange={(q) => setQuantity(product.id, q, product.quantity)}
                        />
                        <span className="text-sm font-semibold">
                          {formatCurrency(unit * quantity)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="cart-remove self-start"
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="cart-panel-footer space-y-3 px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Subtotal</span>
            <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={onCheckout}
              disabled={lines.length === 0}
              className="btn-primary flex-1"
            >
              Checkout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
