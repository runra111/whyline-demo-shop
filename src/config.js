// PayCore settles in KZT and supports idempotency keys (ADR-005).
export const PAYCORE_URL = process.env.PAYCORE_URL ?? 'http://localhost:4000';
export const PAYCORE_KEY = process.env.PAYCORE_KEY ?? 'demo-key';
export const CURRENCY = 'KZT';
