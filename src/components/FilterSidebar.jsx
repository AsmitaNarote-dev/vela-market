import { SlidersHorizontal, Star, X } from 'lucide-react';

const PRICE_PRESETS = [
  { id: 'under-50', label: 'Under $50', min: '', max: '50' },
  { id: '50-150', label: '$50–$150', min: '50', max: '150' },
  { id: 'over-150', label: '$150+', min: '150', max: '' },
];

const RATING_OPTIONS = [
  { value: 4.5, label: '4.5 & up' },
  { value: 4, label: '4.0 & up' },
  { value: 3.5, label: '3.5 & up' },
];

function FilterContent({
  categories,
  totalProducts,
  filters,
  onChange,
  onClearAll,
  hasActiveFilters,
}) {
  const activePreset = PRICE_PRESETS.find(
    (p) => String(filters.minPrice) === p.min && String(filters.maxPrice) === p.max,
  );

  return (
    <>
      <div className="sidebar-header">
        <h2 className="sidebar-title">
          <SlidersHorizontal size={15} />
          Filters
        </h2>
        {hasActiveFilters && (
          <button type="button" className="link-btn" onClick={onClearAll}>
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <div className="filter-group">
        <span className="filter-label">Category</span>
        <div className="filter-list">
          <button
            type="button"
            className={`filter-option ${filters.category === 'all' ? 'selected' : ''}`}
            onClick={() => onChange({ category: 'all' })}
          >
            <span>All categories</span>
            <span className="filter-option-count">{totalProducts}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className={`filter-option ${filters.category === cat.slug ? 'selected' : ''}`}
              onClick={() => onChange({ category: cat.slug })}
            >
              <span>{cat.name}</span>
              <span className="filter-option-count">{cat.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="filter-group">
        <span className="filter-label">Price Range</span>
        <div className="price-inputs">
          <div className="price-input-wrap">
            <span className="price-prefix">$</span>
            <input
              type="number"
              min="0"
              placeholder="Min"
              aria-label="Minimum price"
              className="price-input"
              value={filters.minPrice}
              onChange={(e) => onChange({ minPrice: e.target.value })}
            />
          </div>
          <span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>to</span>
          <div className="price-input-wrap">
            <span className="price-prefix">$</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              aria-label="Maximum price"
              className="price-input"
              value={filters.maxPrice}
              onChange={(e) => onChange({ maxPrice: e.target.value })}
            />
          </div>
        </div>
        <div className="price-presets">
          {PRICE_PRESETS.map((preset) => {
            const isSelected = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                className={`preset-chip ${isSelected ? 'active' : ''}`}
                onClick={() =>
                  isSelected
                    ? onChange({ minPrice: '', maxPrice: '' })
                    : onChange({ minPrice: preset.min, maxPrice: preset.max })
                }
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div className="filter-group">
        <span className="filter-label">Minimum Rating</span>
        <div className="rating-options">
          {RATING_OPTIONS.map((opt) => {
            const selected = Number(filters.minRating) === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                className={`rating-option ${selected ? 'selected' : ''}`}
                onClick={() => onChange({ minRating: selected ? '' : opt.value })}
              >
                <span className="stars-inline" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={13}
                      fill={i <= Math.floor(opt.value) ? 'currentColor' : 'none'}
                      strokeWidth={1.8}
                    />
                  ))}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability & Deals */}
      <div className="filter-group">
        <span className="filter-label">Availability</span>
        <label className="toggle-row">
          <span>In stock only</span>
          <input
            type="checkbox"
            className="sr-only"
            checked={filters.inStock}
            onChange={(e) => onChange({ inStock: e.target.checked })}
          />
          <span className="toggle-switch" aria-hidden="true" />
        </label>
        <label className="toggle-row">
          <span>On sale only</span>
          <input
            type="checkbox"
            className="sr-only"
            checked={filters.onSale}
            onChange={(e) => onChange({ onSale: e.target.checked })}
          />
          <span className="toggle-switch" aria-hidden="true" />
        </label>
      </div>
    </>
  );
}

export function FilterSidebar(props) {
  return (
    <aside className="sidebar desktop-sidebar" aria-label="Product filters">
      <FilterContent {...props} />
    </aside>
  );
}

export function MobileFilterDrawer({ open, onClose, ...props }) {
  if (!open) return null;

  return (
    <div
      className="drawer-backdrop left"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Filter products"
    >
      <div className="drawer left">
        <div className="drawer-header">
          <h3>
            <SlidersHorizontal size={17} />
            Filters
          </h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close filters">
            <X size={20} />
          </button>
        </div>
        <div className="drawer-body">
          <FilterContent {...props} />
        </div>
        <div className="drawer-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Show {props.resultCount} {props.resultCount === 1 ? 'result' : 'results'}
          </button>
        </div>
      </div>
    </div>
  );
}
