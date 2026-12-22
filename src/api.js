const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchCategories() {
  return request('/api/categories');
}

export function fetchProducts(params = {}, signal) {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.category && params.category !== 'all') sp.set('category', params.category);
  if (params.minPrice !== '' && params.minPrice != null) sp.set('minPrice', String(params.minPrice));
  if (params.maxPrice !== '' && params.maxPrice != null) sp.set('maxPrice', String(params.maxPrice));
  if (params.minRating) sp.set('minRating', String(params.minRating));
  if (params.inStock) sp.set('inStock', 'true');
  if (params.onSale) sp.set('onSale', 'true');
  if (params.sort && params.sort !== 'featured') sp.set('sort', params.sort);
  if (params.page && params.page > 1) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));

  const qs = sp.toString();
  return request(`/api/products${qs ? `?${qs}` : ''}`, { signal });
}

export function fetchProductDetail(slug) {
  return request(`/api/products/${encodeURIComponent(slug)}`);
}

export function fetchCart() {
  return request('/api/cart');
}

export function addToCart(productId, quantity = 1) {
  return request('/api/cart', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(productId, quantity) {
  return request(`/api/cart/${productId}`, {
    method: 'PATCH',
    headers: JSON_HEADERS,
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId) {
  return request(`/api/cart/${productId}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/api/cart', {
    method: 'DELETE',
  });
}
