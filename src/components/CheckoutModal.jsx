import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import { loadJSON, saveJSON } from '../utils/storage';
import { effectivePrice, handleImageError } from '../utils/product';
import { formatCurrency, formatDateTime } from '../utils/format';

const ORDERS_KEY = 'stockco_orders';
const EMPTY_PAYMENT = { name: '', card: '', expiry: '', cvv: '' };

/**
 * Two-step checkout. Step 1: order summary + cosmetic payment form
 * (non-empty check only). Step 2: success receipt after the order is saved,
 * stock is decremented, and the cart is cleared.
 */
export default function CheckoutModal({ open, onClose }) {
  const { items, clearCart } = useCart();
  const { products, decrementStock } = useProducts();
  const [payment, setPayment] = useState(EMPTY_PAYMENT);
  const [order, setOrder] = useState(null); // non-null → success step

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

  const total = lines.reduce((sum, l) => sum + effectivePrice(l.product) * l.quantity, 0);
  const formFilled = Object.values(payment).every((v) => v.trim() !== '');

  if (!open) return null;

  const setField = (field) => (e) => setPayment((p) => ({ ...p, [field]: e.target.value }));

  const placeOrder = () => {
    if (lines.length === 0 || !formFilled) return;

    const newOrder = {
      id: 'SC-' + String(Math.floor(1000 + Math.random() * 9000)),
      items: lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        price: effectivePrice(l.product),
        quantity: l.quantity,
        imageUrl: l.product.imageUrl,
      })),
      total,
      timestamp: new Date().toISOString(),
    };

    // Persist order, decrement stock, clear cart.
    const orders = loadJSON(ORDERS_KEY, []);
    saveJSON(ORDERS_KEY, [newOrder, ...orders]);
    decrementStock(items);
    clearCart();
    setOrder(newOrder);
    toast.success(`Order ${newOrder.id} placed!`);
  };

  const handleClose = () => {
    setPayment(EMPTY_PAYMENT);
    setOrder(null);
    onClose();
  };

  // ── Step 2: success receipt ──────────────────────────────────────────────
  if (order) {
    return (
      <Modal title="Order Confirmed" onClose={handleClose}>
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 size={48} className="text-muted" />
          <h3 className="mt-3 text-xl font-bold">Thank you for your order!</h3>
          <p className="mt-1 text-sm text-muted">
            Order <span className="font-mono font-semibold text-primary">{order.id}</span> ·{' '}
            {formatDateTime(order.timestamp)}
          </p>

          <div className="card mt-5 w-full p-4 text-left">
            <ul className="divider-y">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 py-2 text-sm">
                  <img
                    src={item.imageUrl}
                    alt=""
                    onError={handleImageError}
                    className="h-8 w-8 rounded-md object-cover"
                  />
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  <span className="text-muted">×{item.quantity}</span>
                  <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-divider pt-3">
              <span className="font-semibold">Total</span>
              <span className="font-bold">{formatCurrency(order.total)}</span>
            </div>
          </div>

          <button type="button" onClick={handleClose} className="btn-primary mt-5 w-full">
            Continue Shopping
          </button>
        </div>
      </Modal>
    );
  }

  // ── Step 1: summary + mock payment ───────────────────────────────────────
  return (
    <Modal title="Checkout" onClose={handleClose}>
      {/* Order summary */}
      <div className="card mb-5 p-4">
        <ul className="space-y-1.5 text-sm">
          {lines.map((l) => (
            <li key={l.product.id} className="flex justify-between gap-3">
              <span className="min-w-0 truncate">
                {l.product.name} <span className="text-muted">×{l.quantity}</span>
              </span>
              <span className="font-medium">
                {formatCurrency(effectivePrice(l.product) * l.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-divider pt-3">
          <span className="font-semibold">Total</span>
          <span className="font-bold">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Mock payment form — cosmetic only, no real payment processing */}
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          placeOrder();
        }}
      >
        <p className="text-xs text-muted">
          Demo checkout — no real payment is processed. All fields are required but not validated.
        </p>
        <label className="block space-y-1.5">
          <span className="checkout-label">Name on card</span>
          <input
            type="text"
            className="input"
            placeholder="Name on card"
            value={payment.name}
            onChange={setField('name')}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="checkout-label">Card number</span>
          <input
            type="text"
            className="input"
            placeholder="Card number"
            inputMode="numeric"
            value={payment.card}
            onChange={setField('card')}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="checkout-label">Expiry (MM/YY)</span>
            <input
              type="text"
              className="input"
              placeholder="MM/YY"
              value={payment.expiry}
              onChange={setField('expiry')}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="checkout-label">CVV</span>
            <input
              type="text"
              className="input"
              placeholder="CVV"
              inputMode="numeric"
              value={payment.cvv}
              onChange={setField('cvv')}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={lines.length === 0 || !formFilled}
          className="btn-primary w-full"
        >
          Place Order · {formatCurrency(total)}
        </button>
      </form>
    </Modal>
  );
}
