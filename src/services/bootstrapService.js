import { normalizeUrl } from "./apiService.js";

export const RETRY_DELAY_MS = 3000;
export const MAX_WAIT_MS = 90000;
export const HEALTH_ENDPOINT = "auth/health";
const FETCH_TIMEOUT_MS = 10000;

const WAKING_UP_MESSAGE = "Waking up server...";
const CONNECTION_ERROR_MESSAGE =
  "Could not connect to the server. Please try again in a moment.";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function checkBackendHealth(signal) {
  const res = await fetch(normalizeUrl(HEALTH_ENDPOINT), {
    method: "GET",
    signal,
  });

  if (!res.ok) {
    throw new Error(`Health check failed with status ${res.status}`);
  }

  return true;
}

export async function warmUpBackend({
  retryDelayMs = RETRY_DELAY_MS,
  maxWaitMs = MAX_WAIT_MS,
  onStatus,
} = {}) {
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    onStatus?.(WAKING_UP_MESSAGE);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      await checkBackendHealth(controller.signal);
      clearTimeout(timeoutId);
      onStatus?.(WAKING_UP_MESSAGE);
      return;
    } catch {
      clearTimeout(timeoutId);

      if (Date.now() - startTime >= maxWaitMs) {
        break;
      }

      await sleep(retryDelayMs);
    }
  }

  throw new Error(CONNECTION_ERROR_MESSAGE);
}
