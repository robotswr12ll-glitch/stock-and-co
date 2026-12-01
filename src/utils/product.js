// Product-related pure helpers shared by the shop and the admin panel.

export const PLACEHOLDER_IMAGE = '/placeholder.svg';

// [keyword to match in product name, Unsplash photo ID]
// Direct images.unsplash.com CDN links — no API key, stable, reliable.
// (source.unsplash.com is deprecated; the CDN itself works fine.)
const PRODUCT_PHOTOS = [
  ['banana', 'photo-1571771894821-ce9b6c11b08e'],
  ['spinach', 'photo-1576045057995-568f588f82fb'],
  ['apple', 'photo-1560806887-1e4cd0b6cbd6'],
  ['milk', 'photo-1550583724-b2692b85b150'],
  ['egg', 'photo-1506976785307-8732e854ad03'],
  ['chicken', 'photo-1598103442097-8b74394b95c6'],
  ['salmon', 'photo-1519708227418-c8fd9a32b7a2'],
  ['sourdough', 'photo-1509440159596-0249088772ff'],
  ['croissant', 'photo-1555507036-ab1f4038808a'],
  ['pasta', 'photo-1551462147-ff29053bfc14'],
  ['olive oil', 'photo-1474979266404-7eaacbcd87c5'],
  ['chip', 'photo-1566478989037-eec170784d0b'],
  ['chocolate', 'photo-1606313564200-e75d5e30476c'],
  ['coffee', 'photo-1517701604599-bb29b565090c'],
  ['sparkling water', 'photo-1548839140-29a749e1cf4d'],
  ['ice cream', 'photo-1563805042-7684c019e1cb'],
  ['pizza', 'photo-1513104890138-7c749659a591'],
  ['paper towel', 'photo-1583947215259-38e31be8751f'],
  ['dish soap', 'photo-1600857544200-b2f666a9a2ec'],
  ['vitamin', 'photo-1571781926291-c477ebfd024b'],
  ['shampoo', 'photo-1608248543803-ba4f8c70ae0b'],
  ['dog food', 'photo-1589924691995-400dc9ecc119'],
  ['cat', 'photo-1573865526739-10659fec78a5'],
  ['diaper', 'photo-1516627145497-ae6968895b74'],
  ['baby wipe', 'photo-1600857544200-b2f666a9a2ec'],
];

/** Build a stable, real product photo URL from a product name. */
export function buildImageUrl(name) {
  const productName = String(name || '').toLowerCase();
  const match = PRODUCT_PHOTOS.find(([keyword]) => productName.includes(keyword));
  const photoId = match?.[1] || 'photo-1542838132-92c53300491e';
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=640&q=80`;
}

/** Generate a valid EAN-13 barcode (in-store "200" prefix + check digit). */
export function generateBarcode() {
  let digits = '200';
  while (digits.length < 12) {
    digits += Math.floor(Math.random() * 10);
  }
  const sum = digits
    .split('')
    .reduce((acc, d, i) => acc + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return digits + String((10 - (sum % 10)) % 10);
}

/** Unit price after discount (discount is a 0-100 percentage). */
export function effectivePrice(product) {
  const price = Number(product?.price) || 0;
  const discount = Math.min(100, Math.max(0, Number(product?.discount) || 0));
  return price * (1 - discount / 100);
}

/** Swap a broken image for the local placeholder (guard against error loops). */
export function handleImageError(event) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = PLACEHOLDER_IMAGE;
}