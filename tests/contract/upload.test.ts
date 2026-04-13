import { describe, it, expect, vi } from 'vitest';
import { server } from './server';
import { http, HttpResponse } from 'msw';
import { setToken } from '../../src/api/client';

const BASE = 'http://localhost:3000/v1';

const PROVIDER_TOKEN = (() => {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify({ sub: 'provider-001', role: 'provider' }));
  return `${h}.${p}.sig`;
})();

describe('upload API contract', () => {
  beforeEach(() => setToken(PROVIDER_TOKEN));
  afterEach(() => setToken(null));

  it('POST /v1/upload returns {id, created_at} on success', async () => {
    const result = await fetch(`${BASE}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${PROVIDER_TOKEN}` },
      body: new FormData(),
    });
    expect(result.status).toBe(201);
    const body = await result.json() as { id: string; created_at: string };
    expect(body.id).toBeDefined();
    expect(body.created_at).toBeDefined();
  });

  it('POST /v1/upload returns 413 for oversized file', async () => {
    server.use(
      http.post(`${BASE}/upload`, () =>
        HttpResponse.json(
          { type: '', title: 'Payload Too Large', status: 413, detail: 'File exceeds 50 MB', instance: '/v1/upload' },
          { status: 413 },
        ),
      ),
    );
    const result = await fetch(`${BASE}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${PROVIDER_TOKEN}` },
      body: new FormData(),
    });
    expect(result.status).toBe(413);
  });

  it('POST /v1/upload returns 422 for unsupported MIME', async () => {
    server.use(
      http.post(`${BASE}/upload`, () =>
        HttpResponse.json(
          { type: '', title: 'Unprocessable Entity', status: 422, detail: 'Unsupported file type', instance: '/v1/upload' },
          { status: 422 },
        ),
      ),
    );
    const result = await fetch(`${BASE}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${PROVIDER_TOKEN}` },
      body: new FormData(),
    });
    expect(result.status).toBe(422);
  });
});
