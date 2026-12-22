import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PackageSearch, Check } from 'lucide-react';
import * as api from './api.js';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { CategoryStrip } from './components/CategoryStrip.jsx';
import { FilterSidebar, MobileFilterDrawer } from './components/FilterSidebar.jsx';
import { Toolbar } from './components/Toolbar.jsx';
import { ProductCard } from './components/ProductCard.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Footer } from './components/Footer.jsx';

const DEFAULT_FILTERS = {
  q: '',
  category: 'all',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  inStock: false,
  onSale: false,
  sort: 'featured',
};

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  shipping: 0,
  total: 0,
  freeShippingThreshold: 120,
  amountToFreeShipping: 120,
};

function readInitialFilters() {
  const sp = new URLSearchParams(window.location.search);
  return {
    q: sp.get('q') || '',
    category: sp.get('category') || 'all',
    minPrice: sp.get('minPrice') || '',
    maxPrice: sp.get('maxPrice') || '',
    minRating: sp.get('minRating') || '',
    inStock: sp.get('inStock') === 'true',
    onSale: sp.get('onSale') === 'true',
    sort: sp.get('sort') || 'featured',
  };
}

export default function App() {
  const [filters, setFilters] = useState(readInitialFilters);
  const [searchInput, setSearchInput] = useState(filters.q);
  const [viewMode, setViewMode] = useState('grid');

  const [categories, setCategories] = useState([]);
  const [totalCatalogProducts, setTotalCatalogProducts] = useState(0);

  const [products, setProducts] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cart, setCart] = useState(EMPTY_CART);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const catalogRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  // Debounce search input -> filters.q
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((prev) => (prev.q === searchInput.trim() ? prev : { ...prev, q: searchInput.trim() }));
    }, 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Sync filters -> URL query string
  useEffect(() => {
    const sp = new URLSearchParams();
    if (filters.q) sp.set('q', filters.q);
    if (filters.category !== 'all') sp.set('category', filters.category);
    if (filters.minPrice !== '') sp.set('minPrice', filters.minPrice);
    if (filters.maxPrice !== '') sp.set('maxPrice', filters.maxPrice);
    if (filters.minRating !== '') sp.set('minRating', String(filters.minRating));
    if (filters.inStock) sp.set('inStock', 'true');
    if (filters.onSale) sp.set('onSale', 'true');
    if (filters.sort !== 'featured') sp.set('sort', filters.sort);

    const qs = sp.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [filters]);

  // Initial categories + cart load
  useEffect(() => {
    api
      .fetchCategories()
      .then((res) => {
        setCategories(res.categories);
        setTotalCatalogProducts(res.totalProducts);
      })
      .catch((err) => console.error('Failed to load categories:', err));

    api
      .fetchCart()
      .then(setCart)
      .catch((err) => console.error('Failed to load cart:', err));
  }, []);

  // Fetch products whenever filters change
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api
      .fetchProducts(filters, controller.signal)
      .then((res) => {
        setProducts(res.items);
        setTotalResults(res.total);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load products.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [filters]);

  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
  }, []);

  const scrollToCatalog = useCallback(() => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenProduct = useCallback(async (slug) => {
    setDetailLoading(true);
    try {
      const data = await api.fetchProductDetail(slug);
      setDetailData(data);
    } catch (err) {
      showToast(err.message || 'Could not open product');
    } finally {
      setDetailLoading(false);
    }
  }, [showToast]);

  const handleAddToCart = useCallback(
    async (product, quantity = 1) => {
      try {
        const updated = await api.addToCart(product.id, quantity);
        setCart(updated);
        setRecentlyAddedId(product.id);
        setTimeout(() => setRecentlyAddedId((id) => (id === product.id ? null : id)), 1200);
        showToast(`Added ${product.title} to your bag`);
      } catch (err) {
        showToast(err.message || 'Could not add item');
      }
    },
    [showToast],
  );

  const handleUpdateCartQty = useCallback(
    async (productId, quantity) => {
      try {
        const updated = await api.updateCartItem(productId, quantity);
        setCart(updated);
      } catch (err) {
        showToast(err.message || 'Could not update quantity');
      }
    },
    [showToast],
  );

  const handleRemoveCartItem = useCallback(
    async (productId) => {
      try {
        const updated = await api.removeCartItem(productId);
        setCart(updated);
      } catch (err) {
        showToast(err.message || 'Could not remove item');
      }
    },
    [showToast],
  );

  const handleClearCart = useCallback(async () => {
    try {
      const updated = await api.clearCart();
      setCart(updated);
      showToast('Bag cleared');
    } catch (err) {
      showToast(err.message || 'Could not clear bag');
    }
  }, [showToast]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.q) {
      chips.push({
        id: 'q',
        label: `Search: “${filters.q}”`,
        onRemove: () => {
          setSearchInput('');
          updateFilters({ q: '' });
        },
      });
    }
    if (filters.category !== 'all') {
      const cat = categories.find((c) => c.slug === filters.category);
      chips.push({
        id: 'category',
        label: cat ? cat.name : filters.category,
        onRemove: () => updateFilters({ category: 'all' }),
      });
    }
    if (filters.minPrice !== '' || filters.maxPrice !== '') {
      const label =
        filters.minPrice && filters.maxPrice
          ? `$${filters.minPrice}–$${filters.maxPrice}`
          : filters.minPrice
            ? `$${filters.minPrice}+`
            : `Under $${filters.maxPrice}`;
      chips.push({
        id: 'price',
        label,
        onRemove: () => updateFilters({ minPrice: '', maxPrice: '' }),
      });
    }
    if (filters.minRating) {
      chips.push({
        id: 'rating',
        label: `${filters.minRating}★ & up`,
        onRemove: () => updateFilters({ minRating: '' }),
      });
    }
    if (filters.inStock) {
      chips.push({
        id: 'inStock',
        label: 'In stock',
        onRemove: () => updateFilters({ inStock: false }),
      });
    }
    if (filters.onSale) {
      chips.push({
        id: 'onSale',
        label: 'On sale',
        onRemove: () => updateFilters({ onSale: false }),
      });
    }
    return chips;
  }, [filters, categories, updateFilters]);

  const hasActiveFilters = activeChips.length > 0;

  return (
    <div className="app">
      <Header
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        cartCount={cart.itemCount}
        onOpenCart={() => setCartOpen(true)}
        onResetHome={() => {
          clearAllFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main>
        <Hero
          onExplore={scrollToCatalog}
          onShowSale={() => {
            updateFilters({ onSale: true });
            scrollToCatalog();
          }}
        />

        <div ref={catalogRef} style={{ scrollMarginTop: 84 }}>
          <CategoryStrip
            categories={categories}
            totalProducts={totalCatalogProducts}
            selectedCategory={filters.category}
            onSelect={(slug) => updateFilters({ category: slug })}
          />
        </div>

        <section className="catalog-section">
          <div className="container catalog-layout">
            <FilterSidebar
              categories={categories}
              totalProducts={totalCatalogProducts}
              filters={filters}
              onChange={updateFilters}
              onClearAll={clearAllFilters}
              hasActiveFilters={hasActiveFilters}
            />

            <div>
              <Toolbar
                total={totalResults}
                loading={loading}
                sort={filters.sort}
                onSortChange={(sort) => updateFilters({ sort })}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                activeChips={activeChips}
                onClearAll={clearAllFilters}
                onOpenMobileFilters={() => setMobileFiltersOpen(true)}
                activeFilterCount={activeChips.length}
              />

              {error ? (
                <div className="state-panel" role="alert">
                  <div className="state-icon">
                    <PackageSearch size={24} />
                  </div>
                  <h3>Unable to load catalog</h3>
                  <p>{error}</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => updateFilters({ ...filters })}
                  >
                    Try again
                  </button>
                </div>
              ) : loading ? (
                <div className={`product-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="skeleton-card">
                      <div className="skeleton-box skeleton-media" />
                      <div className="skeleton-lines">
                        <div className="skeleton-box skeleton-line" style={{ width: '42%' }} />
                        <div className="skeleton-box skeleton-line" style={{ width: '80%' }} />
                        <div className="skeleton-box skeleton-line" style={{ width: '60%' }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="state-panel">
                  <div className="state-icon">
                    <PackageSearch size={24} />
                  </div>
                  <h3>No products match these filters</h3>
                  <p>
                    Try broadening your search term, loosening the price range, or clearing active
                    filters to view all {totalCatalogProducts} items.
                  </p>
                  <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                    Reset all filters
                  </button>
                </div>
              ) : (
                <div className={`product-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      viewMode={viewMode}
                      onOpen={handleOpenProduct}
                      onAdd={(p) => handleAddToCart(p, 1)}
                      justAdded={recentlyAddedId === product.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer
        onResetHome={() => {
          clearAllFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <MobileFilterDrawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        categories={categories}
        totalProducts={totalCatalogProducts}
        filters={filters}
        onChange={updateFilters}
        onClearAll={clearAllFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={totalResults}
      />

      <ProductModal
        data={detailData}
        loading={detailLoading}
        onClose={() => {
          setDetailData(null);
          setDetailLoading(false);
        }}
        onAdd={handleAddToCart}
        onSelectRelated={handleOpenProduct}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveCartItem}
        onClear={handleClearCart}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}
