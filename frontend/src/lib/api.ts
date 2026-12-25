import type { AuthResponse } from "./types";

/**
 * API client for the Express backend (proxied at /api by next.config.ts).
 *
 * - The short-lived access token lives only in memory (never localStorage).
 * - The refresh token is an httpOnly cookie the browser sends to /api/auth/*.
 * - On a 401 the client silently refreshes once and retries the request.
 */

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let accessToken: string | null = null;
let refreshInFlight: Promise<AuthResponse | null> | null = null;
let onSessionRefreshed: ((session: AuthResponse | null) => void) | null = null;

export const tokenStore = {
  get: () => accessToken,
  set: (token: string | null) => {
    accessToken = token;
  },
};

/** Lets the AuthProvider keep its user state in sync with silent refreshes. */
export function setSessionListener(listener: typeof onSessionRefreshed) {
  onSessionRefreshed = listener;
}

async function parseResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    const error = body?.error ?? {};
    throw new ApiError(res.status, error.code ?? "ERROR", error.message ?? res.statusText, error.details);
  }
  return body.data as T;
}

async function doRefresh(): Promise<AuthResponse | null> {
  try {
    const res = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" });
    const session = await parseResponse<AuthResponse>(res);
    tokenStore.set(session.accessToken);
    onSessionRefreshed?.(session);
    return session;
  } catch {
    tokenStore.set(null);
    onSessionRefreshed?.(null);
    return null;
  }
}

/**
 * Refresh tokens rotate on every use, so concurrent refreshes would look like token reuse.
 * Requests are de-duplicated within a tab, and serialised across tabs with the Web Locks API.
 */
export function refreshSession(): Promise<AuthResponse | null> {
  if (!refreshInFlight) {
    const run = async () =>
      typeof navigator !== "undefined" && navigator.locks
        ? await navigator.locks.request("bst-auth-refresh", doRefresh)
        : doRefresh();
    refreshInFlight = run().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Attach the access token and retry after a silent refresh on 401. Default: true */
  auth?: boolean;
}

export async function apiRequest<T>(path: string, { method = "GET", body, auth = true }: RequestOptions = {}): Promise<T> {
  const send = () => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const token = tokenStore.get();
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    return fetch(`/api${path}`, {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  let res = await send();

  if (auth && res.status === 401) {
    const session = await refreshSession();
    if (session) res = await send();
  }

  return parseResponse<T>(res);
}
