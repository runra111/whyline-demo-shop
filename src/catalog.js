import { readFileSync } from 'node:fs';

const products = JSON.parse(readFileSync(new URL('./data/products.json', import.meta.url), 'utf8'));

export function findProducts(query = '') {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const text = `${product.name} ${product.origin}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function getProduct(id) {
  return products.find((product) => product.id === id);
}
