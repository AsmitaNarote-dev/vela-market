import { Check, Plus, Star } from 'lucide-react';

export function formatMoney(value) {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export function ProductCard({ product, viewMode, onOpen, onAdd, justAdded }) {
  const isList = viewMode === 'list';

  return (
    <article className={`product-card ${isList ? 'list' : ''}`}>
      <button
        type="button"
        className={`product-media ${!product.inStock ? 'out-of-stock' : ''}`}
        onClick={() => onOpen(product.slug)}
        aria-label={`View details for ${product.title}`}
      >
        <img src={product.imageUrl} alt={product.title} loading="lazy" />
        <div className="badge-stack">
          {!product.inStock && <span className="badge badge-out">Out of Stock</span>}
          {product.onSale && product.inStock && (
            <span className="badge badge-sale">−{product.discountPercent}%</span>
          )}
          {product.isNew && product.inStock && <span className="badge badge-new">New</span>}
          {product.bestseller && !product.onSale && product.inStock && (
            <span className="badge badge-best">Bestseller</span>
          )}
          {product.inStock && product.stock <= 5 && (
            <span className="badge badge-low">Only {product.stock} left</span>
          )}
        </div>
      </button>

      <div className="product-body">
        <div>
          <div className="product-meta-top">
            <span className="product-category">{product.categoryName}</span>
            <span className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
              <Star size={13} fill="#c58a24" color="#c58a24" strokeWidth={1.6} />
              {product.rating.toFixed(1)}
              <span className="product-rating-count">({product.reviewCount})</span>
            </span>
          </div>

          <button
            type="button"
            className="product-title-btn"
            onClick={() => onOpen(product.slug)}
            style={{ marginTop: 6 }}
          >
            {product.title}
          </button>

          <p className="product-subtitle">{product.subtitle}</p>
          {isList && <p className="product-description-list">{product.description}</p>}
        </div>

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">{formatMoney(product.price)}</span>
            {product.compareAtPrice && (
              <span className="price-compare">{formatMoney(product.compareAtPrice)}</span>
            )}
          </div>

          <button
            type="button"
            className={`add-btn ${justAdded ? 'added' : ''}`}
            disabled={!product.inStock}
            onClick={() => onAdd(product)}
            aria-label={
              product.inStock ? `Add ${product.title} to bag` : `${product.title} is out of stock`
            }
          >
            {!product.inStock ? (
              'Sold out'
            ) : justAdded ? (
              <>
                <Check size={14} strokeWidth={2.5} />
                Added
              </>
            ) : (
              <>
                <Plus size={15} strokeWidth={2.2} />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
