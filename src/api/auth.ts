import { apiFetch } from './client';

export interface LoginResponse {
  token: string;
}

/**
 * POST /v1/auth — stub until zyvia-api implements the login endpoint.
 * In development use the raw JWT from `npm run dev:token` directly.
 */
export async function loginWithCredentials(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/auth', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
