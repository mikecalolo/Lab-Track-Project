import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken, setUnauthorizedHandler } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If there is no saved token there is nothing to restore, so we are ready immediately.
  const [ready, setReady] = useState(() => !getToken());

  const logout = useCallback(() => {
    setToken("");
    setUser(null);
  }, []);

  // Any 401 from the API (expired token) signs the user out.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Restore the session after a page reload.
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    api("/me")
      .then((me) => {
        if (!cancelled) setUser({ ...me, name: me.name || me.email });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api("/login", { method: "POST", body: { email, password }, auth: false });
    setToken(data.token);
    setUser({ ...data.user, name: data.user.name || data.user.email });
  }, []);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}