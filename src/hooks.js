import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import { useData } from "./DataContext.jsx";

// Loads one record (GET /api/<path>) and tracks loading / error / not-found.
export function useFetch(path) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: "", data: null, error: "", status: 0 });
  const key = path + "#" + attempt;

  useEffect(() => {
    let cancelled = false;
    api(path)
      .then((data) => {
        if (!cancelled) setResult({ key, data, error: "", status: 200 });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key, data: null, error: e.message, status: e.status || 0 });
      });
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const done = result.key === key;
  return {
    data: done ? result.data : null,
    error: done ? result.error : "",
    status: done ? result.status : 0,
    loading: !done,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

// Runs a server action (optionally after a confirm box), refreshes the lists, and keeps the error message.
export function useAction() {
  const { reload } = useData();
  const [error, setError] = useState("");

  const run = useCallback(
    async (fn, confirmText) => {
      if (confirmText && !window.confirm(confirmText)) return false;
      setError("");
      try {
        await fn();
        await reload();
        return true;
      } catch (e) {
        setError(e.message);
        return false;
      }
    },
    [reload]
  );

  return { error, setError, run };
}