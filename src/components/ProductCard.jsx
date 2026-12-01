import toast from 'react-hot-toast';
import { ShoppingCart } from 'lucide-react';
import StockBadge from './StockBadge';
import { useCart } from '../context/CartContext';
import { effectivePrice, handleImageError } from '../utils/product';
import { formatCurrency } from '../utils/format';

/** Product card in the shop grid. Click opens the detail modal. */
export default function ProductCard({ product, onSelect, style }) {
  const { addToCart } = useCart();
  const discounted = product.discount > 0;
  const outOfStock = product.quantity <= 0;

  const handleAdd = (e) => {
    e.stopPropagation(); // don't open the detail modal
    addToCart(product.id, 1, product.quantity);
    toast.success('Added to cart!');
  };

  return (
    <div
      className={`card product-card group cursor-pointer ${outOfStock ? 'product-card-out' : ''}`}
      style={style}
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(product)}
    >
      {/* Image with hover zoom */}
      <div className="product-card-image">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={handleImageError}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="product-card-body">
        <div className="flex items-center justify-between gap-2">
          <span className="category-chip">{product.category}</span>
          <StockBadge quantity={product.quantity} />
        </div>

        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold" title={product.name}>
          {product.name}
        </h3>

        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold">{formatCurrency(effectivePrice(product))}</span>
          {discounted && (
            <>
              <span className="text-sm text-muted line-through">
                {formatCurrency(product.price)}
              </span>
              <span className="discount-chip">−{product.discount}%</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className={`btn btn-primary mt-1 w-full ${outOfStock ? 'btn-out-stock' : ''}`}
        >
          <ShoppingCart size={15} />
          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
