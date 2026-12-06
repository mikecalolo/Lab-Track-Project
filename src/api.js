const TOKEN_KEY = "lt_token";

export class ApiError extends Error {
  constructor(message, status = 0, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors; // field errors from POST /api/register
  }
}

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable: the user just has to sign in again after a reload */
  }
}

// AuthContext registers a function here that signs the user out when the server says 401.
let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (auth && token) headers.Authorization = "Bearer " + token;

  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is it running?");
  }

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth && onUnauthorized) onUnauthorized();
  if (!res.ok) throw new ApiError(data.message || "Something went wrong.", res.status, data.errors || null);
  return data;
}