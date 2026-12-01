// Product-related pure helpers shared by the shop and the admin panel.

export const PLACEHOLDER_IMAGE = '/placeholder.svg';

// [keyword to match in product name, loremflickr search term, lock id]
// Lock pins one specific photo per product so images are stable across reloads.
const PRODUCT_PHOTOS = [
  ['banana', 'banana', 101],
  ['spinach', 'spinach', 102],
  ['apple', 'apple,fruit', 103],
  ['milk', 'milk', 104],
  ['egg', 'eggs', 105],
  ['chicken', 'chicken', 106],
  ['salmon', 'salmon', 107],
  ['sourdough', 'bread', 108],
  ['croissant', 'croissant', 109],
  ['pasta', 'pasta', 110],
  ['olive oil', 'oliveoil', 111],
  ['chip', 'chips', 112],
  ['chocolate', 'chocolate', 113],
  ['coffee', 'coffee', 114],
  ['sparkling water', 'water', 115],
  ['ice cream', 'icecream', 116],
  ['pizza', 'pizza', 117],
  ['paper towel', 'towel', 118],
  ['dish soap', 'soap', 119],
  ['vitamin', 'vitamins', 120],
  ['shampoo', 'shampoo', 121],
  ['dog food', 'dogfood', 122],
  ['cat', 'cat', 123],
  ['diaper', 'baby', 124],
  ['baby wipe', 'baby', 125],
];

/** Build a stable product photo URL from a product name. */
export function buildImageUrl(name) {
  const productName = String(name || '').toLowerCase();
  const match = PRODUCT_PHOTOS.find(([keyword]) => productName.includes(keyword));
  if (!match) {
    return 'https://loremflickr.com/640/640/grocery?lock=200';
  }
  const [, term, lock] = match;
  return `https://loremflickr.com/640/640/${term}?lock=${lock}`;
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