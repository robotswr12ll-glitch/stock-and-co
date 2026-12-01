import { buildImageUrl, generateBarcode } from '../utils/product';

// The 12 store categories, in display order.
export const CATEGORIES = [
  'Produce',
  'Dairy & Eggs',
  'Meat & Seafood',
  'Bakery',
  'Pantry',
  'Snacks',
  'Beverages',
  'Frozen',
  'Household',
  'Health & Beauty',
  'Pet Supplies',
  'Baby',
];

// [name, price, quantity, category, description, expirationDate?]
// Quantities are tuned for the demo: Atlantic Salmon (3), Sourdough Loaf (4) and
// Vanilla Bean Ice Cream (2) trigger the "Only X left!" badge; Margherita Pizza (0)
// demos the out-of-stock state. Exactly 5 products carry a 20% discount (marked below).
const SEED = [
  // Produce
  ['Organic Bananas', 1.99, 50, 'Produce', 'Sweet, creamy organic bananas sold by the pound — perfect for smoothies, baking, or a quick grab-and-go snack.', '2026-12-05'],
  ['Baby Spinach 5oz', 2.49, 30, 'Produce', 'Tender baby spinach leaves, triple-washed and ready to eat. Great for salads, sautés, and green smoothies.', '2026-12-03'],
  ['Honeycrisp Apples 3lb', 5.99, 25, 'Produce', 'Crisp, juicy Honeycrisp apples with the perfect balance of sweet and tart. A lunchbox favorite all season long.', '2026-12-20'],

  // Dairy & Eggs
  ['Whole Milk 1L', 3.49, 24, 'Dairy & Eggs', 'Rich, creamy whole milk from local pasture-raised cows. Ideal for cereal, coffee, and baking.', '2026-12-12'],
  ['Free-Range Eggs 12ct', 4.99, 36, 'Dairy & Eggs', 'A dozen large brown eggs from free-range hens, with deep golden yolks perfect for breakfast or baking.', '2026-12-28'],

  // Meat & Seafood
  ['Chicken Breast 1lb', 5.99, 20, 'Meat & Seafood', 'Boneless, skinless chicken breast — lean, versatile protein that grills, bakes, or stir-fries beautifully.', '2026-12-04'],
  ['Atlantic Salmon Fillet', 8.99, 3, 'Meat & Seafood', 'Fresh Atlantic salmon fillet with a buttery texture and rich flavor. Ready for the pan, oven, or grill.', '2026-12-02'],

  // Bakery
  ['Sourdough Loaf', 4.49, 4, 'Bakery', 'Crusty artisan sourdough with a tangy crumb, baked fresh every morning by our in-house bakers.', '2026-12-03'],
  ['Butter Croissants 4ct', 5.99, 18, 'Bakery', 'Flaky, golden croissants made with real butter and laminated over 24 hours. A weekend morning essential.', '2026-12-06'],

  // Pantry
  ['Organic Penne Pasta', 2.99, 40, 'Pantry', 'Bronze-cut organic penne made from 100% durum wheat. Holds sauce beautifully in every ridge.', null],
  ['Extra Virgin Olive Oil 500ml', 9.99, 25, 'Pantry', 'Cold-pressed extra virgin olive oil with a peppery finish. Perfect for dressings, drizzling, and sautéing.', null],

  // Snacks
  ['Sea Salt Kettle Chips', 3.99, 60, 'Snacks', 'Thick-cut kettle chips cooked in small batches and finished with flaky sea salt. Irresistibly crunchy.', null],
  ['70% Dark Chocolate Bar', 2.49, 45, 'Snacks', 'Intense 70% dark chocolate with notes of cherry and espresso. Fair-trade certified and utterly satisfying.', null],

  // Beverages
  ['Cold Brew Coffee 11oz', 4.99, 30, 'Beverages', 'Smooth, low-acid cold brew steeped for 18 hours. Ready to drink straight from the bottle, no sugar needed.', '2027-02-15'],
  ['Sparkling Water 6-Pack', 5.49, 48, 'Beverages', 'Crisp, naturally flavored sparkling water with zero calories and zero sweeteners. Pure refreshment.', null],

  // Frozen
  ['Vanilla Bean Ice Cream 1L', 6.99, 2, 'Frozen', 'Creamy vanilla bean ice cream made with real Madagascar vanilla. Speckled, rich, and scoop-shop worthy.', '2027-05-01'],
  ['Margherita Pizza', 7.99, 0, 'Frozen', 'Wood-fired style margherita pizza with San Marzano tomatoes, fresh mozzarella, and basil on a thin crust.', '2027-06-15'],

  // Household
  ['Paper Towels 6-Pack', 8.99, 35, 'Household', 'Ultra-absorbent 2-ply paper towels that handle big spills with fewer sheets. Six family-size rolls.', null],
  ['Lavender Dish Soap', 3.49, 50, 'Household', 'Plant-based dish soap with a calming lavender scent. Cuts grease effectively while staying gentle on hands.', null],

  // Health & Beauty
  ['Daily Multivitamins 60ct', 12.99, 22, 'Health & Beauty', 'A complete once-daily multivitamin with 23 essential nutrients to support energy, immunity, and focus.', '2028-01-01'],
  ['Argan Shampoo 500ml', 7.49, 28, 'Health & Beauty', 'Sulfate-free shampoo enriched with Moroccan argan oil. Leaves hair soft, shiny, and deeply nourished.', null],

  // Pet Supplies
  ['Grain-Free Dog Food 5lb', 14.99, 18, 'Pet Supplies', 'Premium grain-free kibble with real chicken as the first ingredient. Formulated for all life stages.', '2027-08-01'],
  ['Salmon Cat Treats', 4.49, 40, 'Pet Supplies', 'Crunchy cat treats made with real salmon. Irresistible flavor that keeps cats coming back for more.', null],

  // Baby
  ['Diapers Size 3, 42ct', 11.99, 25, 'Baby', 'Ultra-soft, hypoallergenic diapers with up to 12 hours of leak protection. Fits babies 16–28 lbs.', null],
  ['Sensitive Baby Wipes 3-Pack', 6.49, 30, 'Baby', 'Fragrance-free wipes made with 99% water, gentle enough for newborn skin. Three resealable packs.', null],
];

// Exactly 5 products get a 20% launch discount.
const DISCOUNTED = new Set([
  'Butter Croissants 4ct',
  'Extra Virgin Olive Oil 500ml',
  'Sea Salt Kettle Chips',
  'Cold Brew Coffee 11oz',
  'Diapers Size 3, 42ct',
]);

/** Build the 25-product seed catalog. Called once, on first load. */
export function seedProducts() {
  return SEED.map(([name, price, quantity, category, description, expirationDate]) => ({
    id: crypto.randomUUID(),
    name,
    price,
    quantity,
    category,
    expirationDate: expirationDate || null,
    barcode: generateBarcode(),
    description,
    imageUrl: buildImageUrl(name),
    discount: DISCOUNTED.has(name) ? 20 : 0,
    createdAt: new Date().toISOString(),
  }));
}
