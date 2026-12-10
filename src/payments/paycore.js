import { setTimeout as sleep } from 'node:timers/promises';
import { CURRENCY, PAYCORE_KEY, PAYCORE_URL } from '../config.js';
import { backoffDelay } from './backoff.js';

const MAX_RETRIES = 3;
const REQUEST_TIMEOUT_MS = 2000;

export class PayCoreError extends Error {
  // status is undefined when PayCore did not answer at all.
  constructor(message, { status, declineCode, cause } = {}) {
    super(message, { cause });
    this.status = status;
    this.declineCode = declineCode;
  }
}

// Only temporary failures are worth another attempt: no answer, 429 and 5xx.
export function isRetryable(error) {
  if (error.declineCode) return false;
  return error.status === undefined || error.status === 429 || error.status >= 500;
}

async function sendCharge(order, request) {
  let response;
  try {
    response = await request(`${PAYCORE_URL}/charges`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${PAYCORE_KEY}`,
        'content-type': 'application/json',
        'idempotency-key': order.id,
      },
      body: JSON.stringify({
        amount: order.total,
        currency: CURRENCY,
        card: order.card,
        reference: order.id,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new PayCoreError('PayCore did not answer', { cause });
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new PayCoreError(`PayCore answered ${response.status}`, {
      status: response.status,
      declineCode: body.decline_code,
    });
  }
  return body;
}

export async function chargeOrder(
  order,
  { request = fetch, wait = sleep, log = console.warn } = {},
) {
  for (let retries = 0; ; retries += 1) {
    try {
      return await sendCharge(order, request);
    } catch (error) {
      if (retries >= MAX_RETRIES || !isRetryable(error)) throw error;
      log(`Payment retry ${retries + 1} for ${order.id}: ${error.message}`);
      await wait(backoffDelay(retries));
    }
  }
}
