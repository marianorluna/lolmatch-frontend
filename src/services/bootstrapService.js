import { normalizeUrl } from "./apiService.js";

export const RETRY_DELAY_MS = 3000;
export const MAX_WAIT_MS = 90000;
export const HEALTH_ENDPOINT = "auth/health";
const FETCH_TIMEOUT_MS = 10000;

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
  onProgress,
} = {}) {
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    const elapsed = Date.now() - startTime;
    const percent = Math.min(60, 10 + Math.floor((elapsed / maxWaitMs) * 50));

    onProgress?.(percent, "Despertando servidor...");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      await checkBackendHealth(controller.signal);
      clearTimeout(timeoutId);
      onProgress?.(60, "Despertando servidor...");
      return;
    } catch {
      clearTimeout(timeoutId);

      if (Date.now() - startTime >= maxWaitMs) {
        break;
      }

      await sleep(retryDelayMs);
    }
  }

  throw new Error(
    "No se pudo conectar con el servidor. Inténtalo de nuevo en unos momentos."
  );
}
