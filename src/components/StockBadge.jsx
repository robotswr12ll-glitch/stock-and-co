// Stock status badge shared by the product card and product detail modal.
export default function StockBadge({ quantity }) {
  if (quantity <= 0) {
    return <span className="stock-chip stock-chip-out">Out of Stock</span>;
  }
  if (quantity <= 5) {
    return <span className="stock-chip stock-chip-low">Only {quantity} left!</span>;
  }
  return <span className="stock-chip stock-chip-in">In Stock</span>;
}
