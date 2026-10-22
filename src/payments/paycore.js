import { CURRENCY, PAYCORE_KEY, PAYCORE_URL } from '../config.js';

const REQUEST_TIMEOUT_MS = 2000;

export class PayCoreError extends Error {
  // status is undefined when PayCore did not answer at all.
  constructor(message, { status, declineCode, cause } = {}) {
    super(message, { cause });
    this.status = status;
    this.declineCode = declineCode;
  }
}

async function sendCharge(order, request) {
  let response;
  try {
    response = await request(`${PAYCORE_URL}/charges`, {
      method: 'POST',
      headers: { authorization: `Bearer ${PAYCORE_KEY}`, 'content-type': 'application/json' },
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

export async function chargeOrder(order, { request = fetch } = {}) {
  return sendCharge(order, request);
}
