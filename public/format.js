const tenge = new Intl.NumberFormat('en-US');

export const formatPrice = (amount) => `${tenge.format(amount)} ₸`;

// Creates an element with text. Text is never parsed as HTML.
export function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
