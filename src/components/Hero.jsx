import { ArrowDownRight } from 'lucide-react';

export function Hero({ onExplore, onShowSale }) {
  return (
    <section className="hero">
      <div className="container">
        <div className="hero-card">
          <div className="hero-copy">
            <span className="hero-eyebrow">New Season Collection</span>
            <h1 className="hero-title">Everyday goods, thoughtfully curated.</h1>
            <p className="hero-subtitle">
              Tactile home objects, dependable tech, and enduring daily staples across four
              curated categories — built to look quieter and last longer.
            </p>
            <div className="hero-ctas">
              <button type="button" className="btn btn-primary" onClick={onExplore}>
                Explore catalog
                <ArrowDownRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={onShowSale}>
                View on sale
              </button>
            </div>
          </div>
          <div className="hero-media">
            <img
              src="/images/hero-lifestyle.jpg"
              alt="Sunlit minimalist wooden sideboard styled with stoneware lamp, sage linen throw, ceramic mug, and walnut tray"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
