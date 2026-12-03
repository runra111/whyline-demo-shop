// A local stand-in for PayCore, so that the shop runs without a real payment provider.
// Set FAIL_RATE to 0.3 to answer 503 to about 30% of the requests.
import { randomUUID } from 'node:crypto';
import express from 'express';

const failRate = Number(process.env.FAIL_RATE ?? 0);
const port = Number(process.env.PAYCORE_PORT ?? 4000);
const charges = new Map();
const app = express();
app.use(express.json());

app.post('/charges', (req, res) => {
  const { amount, currency, card, reference } = req.body;
  const key = req.get('idempotency-key');
  if (Math.random() < failRate) {
    console.log(`503 ${reference}`);
    return res.status(503).json({ error: 'temporarily_unavailable' });
  }
  if (card === 'tok_insufficient_funds') {
    console.log(`declined ${reference}`);
    return res.status(402).json({ decline_code: 'insufficient_funds' });
  }
  if (charges.has(key)) {
    console.log(`repeated ${reference}, returning the first charge`);
    return res.status(200).json(charges.get(key));
  }
  const charge = { id: `ch_${randomUUID()}`, amount, currency, reference };
  if (key) charges.set(key, charge);
  console.log(`charged ${amount} ${currency} for ${reference}`);
  res.status(201).json(charge);
});

app.listen(port, () => console.log(`Fake PayCore: http://localhost:${port}`));
