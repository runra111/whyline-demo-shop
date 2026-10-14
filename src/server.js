import { fileURLToPath } from 'node:url';
import express from 'express';
import { priceCart } from './cart.js';
import { findProducts } from './catalog.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.get('/api/products', (req, res) => {
    res.json(findProducts(String(req.query.q ?? '')));
  });

  app.post('/api/cart/price', (req, res) => res.json(priceCart(req.body?.items)));

  // Express needs all four arguments to treat this as an error handler.
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof RangeError) return res.status(400).json({ error: error.message });
    console.error(error);
    res.status(500).json({ error: 'Something went wrong.' });
  });

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => console.log(`Northwind Shop: http://localhost:${port}`));
}
