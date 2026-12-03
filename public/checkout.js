import { post } from './api.js';
import { clearCart, readCart } from './cart.js';
import { formatPrice } from './format.js';

const GIVE_UP_AFTER_MS = 3000;

// One id per order, also when the customer presses Pay again. PayCore uses it as the idempotency
// key, so the same order is never charged twice.
const orderId = sessionStorage.getItem('northwind-order') ?? crypto.randomUUID();
sessionStorage.setItem('northwind-order', orderId);

const form = document.querySelector('#checkout');
const button = form.querySelector('button');
const message = document.querySelector('#message');
const total = document.querySelector('#total');

async function showTotal() {
  const code = form.elements.code.value;
  const order = await post('/api/cart/price', { items: readCart(), code });
  total.textContent = `Total: ${formatPrice(order.total)}`;
}

form.elements.code.addEventListener('change', () => {
  message.textContent = '';
  showTotal().catch((error) => {
    message.textContent = error.message;
  });
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  message.textContent = '';
  const { email, card, code } = Object.fromEntries(new FormData(form));
  const signal = AbortSignal.timeout(GIVE_UP_AFTER_MS);
  try {
    await post('/api/checkout', { orderId, items: readCart(), email, card, code }, { signal });
    clearCart();
    sessionStorage.removeItem('northwind-order');
    location.href = '/thanks.html';
  } catch (error) {
    const late = error.name === 'TimeoutError';
    message.textContent = late ? 'The payment takes too long. Please try again.' : error.message;
    button.disabled = false;
  }
});

showTotal().catch((error) => {
  message.textContent = error.message;
  button.disabled = true;
});
