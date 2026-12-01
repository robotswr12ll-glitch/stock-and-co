import { useState } from 'react';
import toast from 'react-hot-toast';
import { ShoppingCart } from 'lucide-react';
import Modal from './Modal';
import StockBadge from './StockBadge';
import QuantityStepper from './QuantityStepper';
import { useCart } from '../context/CartContext';
import { effectivePrice, handleImageError } from '../utils/product';
import { formatCurrency, formatDate } from '../utils/format';

/** Product detail modal: full info, quantity stepper, and add-to-cart. */
export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const discounted = product.discount > 0;
  const outOfStock = product.quantity <= 0;
  const bestBefore = formatDate(product.expirationDate);

  const handleAdd = () => {
    addToCart(product.id, qty, product.quantity);
    toast.success('Added to cart!');
    onClose();
  };

  return (
    <Modal title={product.name} onClose={onClose} wide>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className={`product-card-image ${outOfStock ? 'product-card-out' : ''}`}>
          <img
            src={product.imageUrl}
            alt={product.name}
            onError={handleImageError}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="category-chip">
              {product.category}
            </span>
            <StockBadge quantity={product.quantity} />
          </div>

          <p className="text-sm leading-relaxed text-muted">{product.description}</p>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">{formatCurrency(effectivePrice(product))}</span>
            {discounted && (
              <>
                <span className="text-base text-muted line-through">
                  {formatCurrency(product.price)}
                </span>
                <span className="discount-chip">−{product.discount}%</span>
              </>
            )}
          </div>

          <dl className="space-y-1 text-xs text-muted">
            <div className="flex gap-2">
              <dt className="font-medium">SKU:</dt>
              <dd className="font-mono">{product.barcode}</dd>
            </div>
            {bestBefore && (
              <div className="flex gap-2">
                <dt className="font-medium">Best before:</dt>
                <dd>{bestBefore}</dd>
              </div>
            )}
          </dl>

          <div className="mt-auto flex items-center justify-between gap-3 pt-2">
            <QuantityStepper
              value={qty}
              min={1}
              max={Math.max(product.quantity, 1)}
              onChange={setQty}
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock}
              className={`btn btn-primary flex-1 ${outOfStock ? 'btn-out-stock' : ''}`}
            >
              <ShoppingCart size={16} />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
