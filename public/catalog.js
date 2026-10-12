import { el, formatPrice } from './format.js';

const list = document.querySelector('#products');
const search = document.querySelector('#search');

function card(product) {
  const item = el('li');
  item.append(
    el('strong', product.name),
    el('span', `${product.origin}, ${product.kind}`, 'muted'),
    el('span', formatPrice(product.price)),
  );
  return item;
}

async function show() {
  const query = search.value;
  const response = await fetch(`/api/products?q=${encodeURIComponent(query)}`);
  const products = await response.json();
  if (query !== search.value) return; // a newer search is already on its way
  list.replaceChildren(...products.map(card));
  if (!products.length) list.append(el('li', 'Nothing found.', 'muted'));
}

search.addEventListener('input', show);
show();
