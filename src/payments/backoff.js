const BASE_DELAY_MS = 200;
const JITTER = 0.2;

// 200, 400, 800 ms, each up to 20% longer, so that failed orders do not all retry at once.
export function backoffDelay(retries, random = Math.random) {
  return Math.round(BASE_DELAY_MS * 2 ** retries * (1 + JITTER * random()));
}
