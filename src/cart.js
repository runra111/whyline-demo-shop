import { getProduct } from './catalog.js';

const MAX_QUANTITY = 20;

// The cart lives in the browser, so the server trusts only ids and quantities, never prices.
export function priceCart(items) {
  if (!Array.isArray(items) || items.length === 0) throw new RangeError('The cart is empty.');
  const lines = items.map(({ id, quantity }) => {
    const product = getProduct(id);
    if (!product) throw new RangeError(`Unknown product: ${id}`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new RangeError(`The quantity must be from 1 to ${MAX_QUANTITY}.`);
    }
    return { id, name: product.name, quantity, total: product.price * quantity };
  });
  return { lines, subtotal: lines.reduce((sum, line) => sum + line.total, 0) };
}
