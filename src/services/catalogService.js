import { http } from "./http";

export const catalogService = {
  products: (query, signal) => http("/products", { query, signal }),
  filters: (query, signal) => http("/products/filters", { query, signal }),
  featured: limit => http("/products/featured", { query: { limit } }),
  bestSellers: limit => http("/products/bestsellers", { query: { limit } }),
  newArrivals: limit => http("/products/new-arrivals", { query: { limit } }),
  trending: limit => http("/products/trending", { query: { limit } }),
  search: (q, signal) => http("/products/search", { query: { q }, signal }),
  product: (id, signal) => http(`/products/${encodeURIComponent(id)}`, { signal }),
  recommendations: id => http(`/products/${encodeURIComponent(id)}/recommendations`),
  byIds: ids => http("/products", { query: { ids, limit: 48 } }).then(r => r.items),

  categories: kind => http("/categories", { query: { kind } }),
  category: (id, signal) => http(`/categories/${encodeURIComponent(id)}`, { signal })
};
