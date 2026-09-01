import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { warmUpBackend } from "../services/bootstrapService";

const MIN_SPLASH_MS = 1500;

export function useAppBootstrap({ enabled = true } = {}) {
  const { loading: authLoading } = useAuth();
  const [message, setMessage] = useState(
    enabled ? "Waking up server..." : ""
  );
  const [error, setError] = useState(null);
  const [healthReady, setHealthReady] = useState(!enabled);
  const [minTimeReady, setMinTimeReady] = useState(!enabled);
  const [attempt, setAttempt] = useState(0);
  const startTimeRef = useRef(enabled ? Date.now() : 0);

  const isReady =
    !enabled || (healthReady && !authLoading && minTimeReady && !error);

  const retry = useCallback(() => {
    startTimeRef.current = Date.now();
    setMessage("Waking up server...");
    setError(null);
    setHealthReady(false);
    setMinTimeReady(false);
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const runWarmUp = async () => {
      try {
        await warmUpBackend({
          onStatus: (msg) => {
            if (cancelled) return;
            setMessage(msg);
          },
        });

        if (cancelled) return;
        setHealthReady(true);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not connect to the server. Please try again in a moment."
        );
      }
    };

    runWarmUp();

    return () => {
      cancelled = true;
    };
  }, [enabled, attempt]);

  useEffect(() => {
    if (!enabled) return;

    const elapsed = Date.now() - startTimeRef.current;
    const remaining = Math.max(0, MIN_SPLASH_MS - elapsed);
    const timer = setTimeout(() => setMinTimeReady(true), remaining);

    return () => clearTimeout(timer);
  }, [enabled, attempt]);

  useEffect(() => {
    if (!enabled || error) return;

    if (!healthReady) {
      setMessage("Waking up server...");
    } else if (authLoading) {
      setMessage("Verifying session...");
    } else if (!minTimeReady) {
      setMessage("Almost ready...");
    }
  }, [enabled, error, healthReady, authLoading, minTimeReady]);

  return {
    isReady,
    message,
    error,
    retry,
  };
}
