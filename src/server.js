import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { priceCart } from './cart.js';
import { findProducts } from './catalog.js';
import { chargeOrder, PayCoreError } from './payments/paycore.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp({ charge = chargeOrder } = {}) {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.get('/api/products', (req, res) => {
    res.json(findProducts(String(req.query.q ?? '')));
  });

  app.post('/api/cart/price', (req, res) => res.json(priceCart(req.body?.items)));

  app.post('/api/checkout', async (req, res) => {
    const { items, email, card } = req.body ?? {};
    if (!/^\S+@\S+$/.test(email ?? '')) throw new RangeError('Enter a valid email.');
    const cart = priceCart(items);
    const order = { id: randomUUID(), email, card, lines: cart.lines, total: cart.subtotal };
    const payment = await charge(order);
    res.status(201).json({ orderId: order.id, total: order.total, paymentId: payment.id });
  });

  // Express needs all four arguments to treat this as an error handler.
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof RangeError) return res.status(400).json({ error: error.message });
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
