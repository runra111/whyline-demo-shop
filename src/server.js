import { fileURLToPath } from 'node:url';
import express from 'express';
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

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => console.log(`Northwind Shop: http://localhost:${port}`));
}
