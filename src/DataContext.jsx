import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const DataContext = createContext(null);

async function fetchAll() {
  const [equipment, requests, issues] = await Promise.all([
    api("/equipment"),
    api("/requests"),
    api("/issues"),
  ]);
  return { equipment, requests, issues };
}

// Only mounted while a user is signed in (see RequireAuth), so it starts fresh on every login.
export function DataProvider({ children }) {
  const [data, setData] = useState({ equipment: [], requests: [], issues: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  // useEffect loads the data from the Express API.
  useEffect(() => {
    let cancelled = false;
    fetchAll()
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setError("");
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // Quietly refresh after a change (no loading flash).
  const reload = useCallback(async () => {
    try {
      setData(await fetchAll());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // "Try again" button on the error state.
  const retry = useCallback(() => {
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({ ...data, loading, error, reload, retry }),
    [data, loading, error, reload, retry]
  );
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  return useContext(DataContext);
}