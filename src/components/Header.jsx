import { useEffect, useRef } from 'react';
import { Search, ShoppingBag, X } from 'lucide-react';

export function Header({ searchValue, onSearchChange, cartCount, onOpenCart, onResetHome }) {
  const inputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'SELECT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <div className="announcement">
        Complimentary standard shipping on orders over $120 &nbsp;·&nbsp; 30-day effortless returns
      </div>
      <header className="header">
        <div className="container header-inner">
          <button type="button" className="brand" onClick={onResetHome} aria-label="Vela Market home">
            <span className="brand-mark">
              Vela<span className="brand-dot" aria-hidden="true" />
            </span>
            <span className="brand-tag">Market</span>
          </button>

          <div className="search-wrap" role="search">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              className="search-input"
              placeholder="Search products, brands, or materials…"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search products"
            />
            {searchValue ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  onSearchChange('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            ) : (
              <span className="search-kbd" aria-hidden="true">/</span>
            )}
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="cart-btn"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            >
              <ShoppingBag size={18} strokeWidth={1.9} />
              <span>Bag</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
