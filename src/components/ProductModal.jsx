import { useEffect, useState } from 'react';
import { Minus, Plus, Star, X } from 'lucide-react';
import { formatMoney } from './ProductCard.jsx';

export function ProductModal({ data, loading, onClose, onAdd, onSelectRelated }) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [data?.product?.id]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!data && !loading) return null;

  const product = data?.product;
  const related = data?.related ?? [];

  return (
    <div
      className="backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product ? product.title : 'Product details'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close product detail">
          <X size={18} />
        </button>

        {loading || !product ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--ink-muted)' }}>
            Loading product details…
          </div>
        ) : (
          <>
            <div className="modal-grid">
              <div className="modal-media">
                <img src={product.imageUrl} alt={product.title} />
              </div>

              <div className="modal-body">
                <span className="modal-brand">
                  {product.brand} &nbsp;·&nbsp; {product.categoryName}
                </span>
                <h2 className="modal-title">{product.title}</h2>
                <p className="modal-subtitle">{product.subtitle}</p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="stars-inline" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        size={15}
                        fill={i <= Math.round(product.rating) ? 'currentColor' : 'none'}
                        strokeWidth={1.7}
                      />
                    ))}
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                    {product.rating.toFixed(1)}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                    ({product.reviewCount} reviews)
                  </span>
                </div>

                <div className="modal-price-row">
                  <span className="modal-price">{formatMoney(product.price)}</span>
                  {product.compareAtPrice && (
                    <>
                      <span className="modal-compare">{formatMoney(product.compareAtPrice)}</span>
                      <span className="badge badge-sale">Save {product.discountPercent}%</span>
                    </>
                  )}
                </div>

                <p className="modal-desc">{product.description}</p>

                <div className="stock-indicator">
                  <span
                    className={`stock-dot ${
                      !product.inStock ? 'out' : product.stock <= 5 ? 'low' : 'in'
                    }`}
                  />
                  {!product.inStock
                    ? 'Currently out of stock'
                    : product.stock <= 5
                      ? `Low stock — only ${product.stock} remaining`
                      : `In stock (${product.stock} available)`}
                </div>

                <div className="modal-actions">
                  <div className="qty-stepper" aria-label="Quantity">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={!product.inStock || qty <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>
                    <span>{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                      disabled={!product.inStock || qty >= product.stock}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={!product.inStock}
                    onClick={() => {
                      onAdd(product, qty);
                      onClose();
                    }}
                  >
                    {product.inStock
                      ? `Add to Bag · ${formatMoney(product.price * qty)}`
                      : 'Out of Stock'}
                  </button>
                </div>

                {product.specs?.length > 0 && (
                  <div className="specs-list">
                    {product.specs.map((spec) => (
                      <div key={spec.label} className="spec-row">
                        <span className="spec-label">{spec.label}</span>
                        <span className="spec-value">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <div className="related-section">
                <h4>Pairs well with</h4>
                <div className="related-grid">
                  {related.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="related-card"
                      onClick={() => onSelectRelated(item.slug)}
                    >
                      <img src={item.imageUrl} alt={item.title} loading="lazy" />
                      <span className="related-card-title">{item.title}</span>
                      <span className="related-card-price">{formatMoney(item.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
