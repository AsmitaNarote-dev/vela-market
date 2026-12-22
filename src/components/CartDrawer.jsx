import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react';
import { formatMoney } from './ProductCard.jsx';

export function CartDrawer({ open, cart, onClose, onUpdateQty, onRemove, onClear }) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pct = Math.min(100, Math.round((cart.subtotal / cart.freeShippingThreshold) * 100));

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer">
        <div className="drawer-header">
          <h3>
            <ShoppingBag size={18} />
            Your Bag ({cart.itemCount})
          </h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag">
            <X size={20} />
          </button>
        </div>

        <div className="shipping-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Truck size={15} color="var(--accent)" />
            {cart.subtotal === 0 ? (
              <span>Free shipping on orders over {formatMoney(cart.freeShippingThreshold)}</span>
            ) : cart.amountToFreeShipping > 0 ? (
              <span>
                Add <strong>{formatMoney(cart.amountToFreeShipping)}</strong> more for free shipping
              </span>
            ) : (
              <span>
                You unlocked <strong>free standard shipping</strong>!
              </span>
            )}
          </div>
          <div className="shipping-track">
            <div className="shipping-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {cart.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 12px', color: 'var(--ink-muted)' }}>
              <ShoppingBag size={36} strokeWidth={1.3} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
              <p style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 600, color: 'var(--ink)' }}>
                Your bag is empty
              </p>
              <p style={{ margin: '0 0 20px', fontSize: 14 }}>
                Browse the catalog to add everyday favorites.
              </p>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Continue browsing
              </button>
            </div>
          ) : (
            <>
              {cart.items.map((item) => (
                <div key={item.productId} className="cart-item">
                  <img src={item.product.imageUrl} alt={item.product.title} />
                  <div className="cart-item-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span className="cart-item-title">{item.product.title}</span>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => onRemove(item.productId)}
                      >
                        Remove
                      </button>
                    </div>
                    <span className="cart-item-meta">{item.product.brand}</span>
                    <div className="cart-item-bottom">
                      <div className="mini-stepper">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.product.title}`}
                        >
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          aria-label={`Increase quantity of ${item.product.title}`}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="cart-item-price">{formatMoney(item.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 14, textAlign: 'right' }}>
                <button type="button" className="link-btn" onClick={onClear}>
                  Clear bag
                </button>
              </div>
            </>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatMoney(cart.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{cart.shipping === 0 ? 'Free' : formatMoney(cart.shipping)}</span>
            </div>
            <div className="summary-row total">
              <span>Estimated Total</span>
              <span>{formatMoney(cart.total)}</span>
            </div>
            <p className="drawer-footer-note">
              Saved automatically in your Vela Market SQLite database.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
