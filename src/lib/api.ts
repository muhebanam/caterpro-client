import type { ApiEnvelope } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type TokenCache = { value: string; expiresAt: number };
let tokenCache: TokenCache | null = null;

export function clearTokenCache() {
  tokenCache = null;
}

export async function getAccessToken(force = false): Promise<string | null> {
  if (!force && tokenCache && tokenCache.expiresAt > Date.now()) {
    return tokenCache.value;
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/token`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as { token?: string };
    if (!payload.token) return null;

    tokenCache = { value: payload.token, expiresAt: Date.now() + 50 * 60 * 1000 };
    return payload.token;
  } catch {
    return null;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
  cache?: RequestCache;
};

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  const { method = "GET", body, auth = true, signal, cache = "no-store" } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = await getAccessToken();
    if (!token) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("caterpro:unauthorized"));
      }
      throw new ApiError(401, "Please sign in to continue.");
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      cache,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "We could not reach the CaterPro server. Please check your connection.");
  }

  if (response.status === 401) {
    clearTokenCache();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("caterpro:unauthorized"));
    }
  }

  const payload = (await response.json().catch(() => null)) as
    | (ApiEnvelope<T> & { details?: unknown })
    | null;

  if (!response.ok || !payload) {
    throw new ApiError(
      response.status,
      payload?.message ?? "Something went wrong. Please try again.",
      payload?.details,
    );
  }

  return payload;
}

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}
