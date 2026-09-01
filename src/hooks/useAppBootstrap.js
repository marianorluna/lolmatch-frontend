import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { warmUpBackend } from "../services/bootstrapService";

const MIN_SPLASH_MS = 1500;
const PROGRESS_TICK_MS = 50;

export function useAppBootstrap({ enabled = true } = {}) {
  const { loading: authLoading } = useAuth();
  const [progress, setProgress] = useState(enabled ? 0 : 100);
  const [message, setMessage] = useState(
    enabled ? "Despertando servidor..." : ""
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
    setProgress(0);
    setMessage("Despertando servidor...");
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
          onProgress: (percent, msg) => {
            if (cancelled) return;
            setProgress((prev) => Math.max(prev, percent));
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
            : "No se pudo conectar con el servidor."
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

    const interval = setInterval(() => {
      setProgress((prev) => {
        let target = 10;

        if (!healthReady) {
          target = Math.max(prev, 10);
        } else if (authLoading) {
          target = 60;
        } else if (!minTimeReady) {
          target = 85;
        } else {
          target = 100;
        }

        if (prev >= target) return prev;
        return Math.min(target, prev + 1);
      });

      if (healthReady && authLoading) {
        setMessage("Verificando sesión...");
      } else if (healthReady && !authLoading) {
        setMessage("LOADING...");
      }
    }, PROGRESS_TICK_MS);

    return () => clearInterval(interval);
  }, [enabled, error, healthReady, authLoading, minTimeReady]);

  return {
    isReady,
    progress,
    message,
    error,
    retry,
  };
}
