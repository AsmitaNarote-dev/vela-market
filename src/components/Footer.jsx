export function Footer({ onResetHome }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <button type="button" className="brand" onClick={onResetHome}>
          <span className="brand-mark" style={{ fontSize: 22 }}>
            Vela<span className="brand-dot" aria-hidden="true" />
          </span>
          <span className="brand-tag">Market</span>
        </button>
        <p className="footer-copy" style={{ margin: 0 }}>
          Full-stack lifestyle storefront · React, Vite, Express &amp; SQLite
        </p>
      </div>
    </footer>
  );
}
