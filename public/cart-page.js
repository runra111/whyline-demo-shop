import { post } from './api.js';
import { readCart, removeFromCart } from './cart.js';
import { el, formatPrice } from './format.js';

const list = document.querySelector('#lines');
const total = document.querySelector('#total');
const toCheckout = document.querySelector('#to-checkout');

function row(line) {
  const item = el('li');
  const button = el('button', 'Remove');
  button.addEventListener('click', () => {
    removeFromCart(line.id);
    show();
  });
  item.append(
    el('span', `${line.name} × ${line.quantity}`),
    el('span', formatPrice(line.total)),
    button,
  );
  return item;
}

async function show() {
  const items = readCart();
  toCheckout.hidden = !items.length;
  if (!items.length) {
    list.replaceChildren(el('li', 'Your cart is empty.', 'muted'));
    total.textContent = '';
    return;
  }
  try {
    const cart = await post('/api/cart/price', { items });
    list.replaceChildren(...cart.lines.map(row));
    total.textContent = `Total: ${formatPrice(cart.subtotal)}`;
  } catch (error) {
    total.textContent = error.message;
  }
}

show();
