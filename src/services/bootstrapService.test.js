import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  checkBackendHealth,
  warmUpBackend,
  RETRY_DELAY_MS,
  MAX_WAIT_MS,
} from "./bootstrapService.js";

vi.mock("./apiService.js", () => ({
  normalizeUrl: (endpoint) => `https://api.example.com/${endpoint}`,
}));

describe("bootstrapService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("checkBackendHealth", () => {
    it("should resolve when health endpoint returns 200", async () => {
      fetch.mockResolvedValue({ ok: true });

      await expect(checkBackendHealth()).resolves.toBe(true);
      expect(fetch).toHaveBeenCalledWith("https://api.example.com/auth/health", {
        method: "GET",
        signal: undefined,
      });
    });

    it("should reject when health endpoint returns non-200", async () => {
      fetch.mockResolvedValue({ ok: false, status: 503 });

      await expect(checkBackendHealth()).rejects.toThrow(
        "Health check failed with status 503"
      );
    });
  });

  describe("warmUpBackend", () => {
    it("should resolve on first successful attempt", async () => {
      fetch.mockResolvedValue({ ok: true });
      const onStatus = vi.fn();

      await warmUpBackend({ onStatus });

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(onStatus).toHaveBeenCalledWith("Waking up server...");
    });

    it("should retry after network failure and then resolve", async () => {
      vi.useFakeTimers();

      fetch
        .mockRejectedValueOnce(new Error("Network error"))
        .mockResolvedValueOnce({ ok: true });

      const onStatus = vi.fn();
      const warmUpPromise = warmUpBackend({ onStatus });

      await vi.advanceTimersByTimeAsync(RETRY_DELAY_MS);
      await warmUpPromise;

      expect(fetch).toHaveBeenCalledTimes(2);
      expect(onStatus).toHaveBeenCalledWith("Waking up server...");

      vi.useRealTimers();
    });

    it("should reject after max wait time is exceeded", async () => {
      vi.useFakeTimers();

      fetch.mockRejectedValue(new Error("Network error"));
      const onStatus = vi.fn();

      const warmUpPromise = warmUpBackend({
        maxWaitMs: MAX_WAIT_MS,
        retryDelayMs: RETRY_DELAY_MS,
        onStatus,
      });

      const rejection = expect(warmUpPromise).rejects.toThrow(
        "Could not connect to the server"
      );

      await vi.advanceTimersByTimeAsync(MAX_WAIT_MS + RETRY_DELAY_MS);
      await rejection;

      vi.useRealTimers();
    });
  });
});
