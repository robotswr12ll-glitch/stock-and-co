import { CATEGORIES } from '../data/seedProducts';

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
];

/** Category + sort dropdowns and the live result count, shown above the grid. */
export default function FiltersBar({ category, onCategoryChange, sort, onSortChange, shown, total }) {
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-muted">
          Showing <span className="font-semibold text-primary">{shown}</span> of{' '}
          <span className="font-semibold text-primary">{total}</span> products
        </p>
        <label className="flex items-center gap-3">
          <span className="section-label">Sort</span>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="input w-auto min-w-40"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <p className="section-label mb-2">Category</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {['All', ...CATEGORIES].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onCategoryChange(value)}
              className={`filter-chip ${category === value ? 'filter-chip-active' : ''}`}
              aria-pressed={category === value}
            >
              {value === 'All' ? 'All categories' : value}
            </button>
          ))}
        </div>
      </div>
      <div className="sr-only" aria-live="polite">
        {category === 'All' ? 'Showing all categories' : `Filtered by ${category}`}
      </div>
    </div>
  );
}
