import type { ProblemDetail } from '../types/api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string ?? 'http://localhost:3000/v1';

export class ApiError extends Error {
  constructor(
    public readonly problem: ProblemDetail,
    public readonly status: number,
  ) {
    super(problem.detail);
    this.name = 'ApiError';
  }
}

// In-memory token store (Principle VI — no localStorage).
// Populated by AuthContext.login() and cleared by AuthContext.logout().
let _token: string | null = null;

export function setToken(token: string | null): void {
  _token = token;
}

export function getToken(): string | null {
  return _token;
}

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  headers.set('Content-Type', 'application/json');
  if (_token && !_token.startsWith('fake-')) {
    headers.set('Authorization', `Bearer ${_token}`);
  }
  return headers;
}

async function parseError(response: Response): Promise<ApiError> {
  let problem: ProblemDetail;
  try {
    problem = (await response.json()) as ProblemDetail;
  } catch {
    problem = {
      type: 'about:blank',
      title: response.statusText || 'Unknown Error',
      status: response.status,
      detail: `HTTP ${response.status.toString()}`,
      instance: response.url,
    };
  }
  // Notify AuthContext to clear session on 401 (expired / invalid token)
  if (response.status === 401) {
    window.dispatchEvent(new Event('auth:unauthorized'));
  }
  return new ApiError(problem, response.status);
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const headers = buildHeaders(init?.headers);

  // For multipart uploads, remove Content-Type so fetch sets it with boundary
  if (init?.body instanceof FormData) {
    headers.delete('Content-Type');
  }

  const response = await fetch(url, { ...init, headers });

  if (!response.ok) {
    throw await parseError(response);
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
