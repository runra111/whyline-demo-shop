import { fileURLToPath } from 'node:url';
import express from 'express';
import { priceCart } from './cart.js';
import { findProducts } from './catalog.js';
import { discountFor } from './discounts.js';
import { confirmationEmail, sendEmail } from './emails.js';
import { chargeOrder, PayCoreError } from './payments/paycore.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const publicDir = fileURLToPath(new URL('../public', import.meta.url));

// The discount is always recalculated here. The total in the browser is display only.
function priceOrder({ items, code } = {}) {
  const { lines, subtotal } = priceCart(items);
  const discount = discountFor(code, subtotal);
  return { lines, subtotal, discount, total: subtotal - discount };
}

export function createApp({ charge = chargeOrder, send = sendEmail } = {}) {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.get('/api/products', (req, res) => {
    res.json(findProducts(String(req.query.q ?? '')));
  });

  app.post('/api/cart/price', (req, res) => res.json(priceOrder(req.body)));

  app.post('/api/checkout', async (req, res) => {
    const { orderId, email, card } = req.body ?? {};
    if (!UUID.test(orderId ?? '')) throw new RangeError('The order id is missing.');
    if (!/^\S+@\S+$/.test(email ?? '')) throw new RangeError('Enter a valid email.');
    const { lines, total } = priceOrder(req.body);
    const order = { id: orderId, email, card, lines, total };
    const payment = await charge(order);
    // The customer has paid, so a mail problem must not turn the answer into an error.
    await send(confirmationEmail(order)).catch((error) => console.error('Email failed', error));
    res.status(201).json({ orderId: order.id, total: order.total, paymentId: payment.id });
  });

  // Express needs all four arguments to treat this as an error handler.
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof RangeError) return res.status(400).json({ error: error.message });
    if (error.declineCode) {
      return res.status(402).json({ error: 'Your card was declined. Try another card.' });
    }
    if (error instanceof PayCoreError) {
      return res.status(502).json({ error: 'The payment did not go through. Please try again.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong.' });
  });

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => console.log(`Northwind Shop: http://localhost:${port}`));
}
