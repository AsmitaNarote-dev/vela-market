export function CategoryStrip({ categories, totalProducts, selectedCategory, onSelect }) {
  return (
    <div className="category-strip">
      <div className="container">
        <div className="category-pills" role="tablist" aria-label="Product categories">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            className={`cat-pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => onSelect('all')}
          >
            <span>All Goods</span>
            <span className="cat-count">{totalProducts}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug}
              className={`cat-pill ${selectedCategory === cat.slug ? 'active' : ''}`}
              onClick={() => onSelect(cat.slug)}
            >
              <span>{cat.name}</span>
              <span className="cat-count">{cat.count}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
