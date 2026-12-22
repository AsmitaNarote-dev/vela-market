import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Top Rated' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'name_asc', label: 'Name: A–Z' },
];

export function Toolbar({
  total,
  loading,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeChips,
  onClearAll,
  onOpenMobileFilters,
  activeFilterCount,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const currentSort = SORT_OPTIONS.find((o) => o.value === sort) || SORT_OPTIONS[0];

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className="mobile-filter-btn"
            onClick={onOpenMobileFilters}
          >
            <SlidersHorizontal size={15} />
            Filters
            {activeFilterCount > 0 && <span className="cart-badge">{activeFilterCount}</span>}
          </button>
          <p className="result-count" aria-live="polite">
            {loading ? (
              'Updating catalog…'
            ) : (
              <>
                Showing <strong>{total}</strong> {total === 1 ? 'product' : 'products'}
              </>
            )}
          </p>
        </div>

        <div className="toolbar-right">
          <div className="sort-wrap" ref={menuRef}>
            <span className="sort-label" id="sort-label">
              Sort by
            </span>
            <div className="sort-dropdown">
              <button
                type="button"
                id="sort-select"
                className="sort-trigger"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                aria-labelledby="sort-label sort-select"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span>{currentSort.label}</span>
                <ChevronDown
                  size={15}
                  className={`sort-chevron ${menuOpen ? 'open' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {menuOpen && (
                <ul className="sort-menu" role="listbox" aria-labelledby="sort-label">
                  {SORT_OPTIONS.map((opt) => {
                    const selected = opt.value === sort;
                    return (
                      <li key={opt.value} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          className={`sort-option ${selected ? 'selected' : ''}`}
                          onClick={() => {
                            onSortChange(opt.value);
                            setMenuOpen(false);
                          }}
                        >
                          <span>{opt.label}</span>
                          {selected && <Check size={14} strokeWidth={2.4} />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="view-toggle" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onViewModeChange('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="active-chips" aria-label="Active filters">
          {activeChips.map((chip) => (
            <span key={chip.id} className="active-chip">
              {chip.label}
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove ${chip.label} filter`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
          <button type="button" className="link-btn" onClick={onClearAll}>
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
