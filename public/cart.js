const KEY = 'northwind-cart';

export function readCart() {
  return JSON.parse(localStorage.getItem(KEY) ?? '[]');
}

function saveCart(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function addToCart(id) {
  const items = readCart();
  const item = items.find((entry) => entry.id === id);
  if (item) item.quantity += 1;
  else items.push({ id, quantity: 1 });
  saveCart(items);
}

export function removeFromCart(id) {
  saveCart(readCart().filter((entry) => entry.id !== id));
}

export function clearCart() {
  localStorage.removeItem(KEY);
}
