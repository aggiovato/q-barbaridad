import { vi } from 'vitest';

/** One answer of the fake API: a status and JSON, or no connection at all. */
export type FakeReply = { status: number; json?: unknown } | 'offline';

export interface FakeRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
}

/**
 * Replaces `fetch` with a fake API that answers with `handle` and records every request, so a
 * spec states what the server says and checks what the device sent.
 */
export function fakeApi(handle: (request: FakeRequest) => FakeReply) {
  const requests: FakeRequest[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const request: FakeRequest = {
      method: init?.method ?? 'GET',
      path: url.pathname,
      query: url.searchParams,
      body:
        typeof init?.body === 'string'
          ? JSON.parse(init.body)
          : init?.body instanceof FormData
            ? init.body
            : undefined,
    };
    requests.push(request);
    const reply = handle(request);
    if (reply === 'offline') throw new TypeError('Failed to fetch');
    return new Response(reply.json === undefined ? null : JSON.stringify(reply.json), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { requests, paths: () => requests.map((request) => `${request.method} ${request.path}`) };
}

/** Ids the contracts accept, numbered for readability. */
export const id = (n: number) => `019afb3c-0000-7000-8000-${String(n).padStart(12, '0')}`;

export const ME = { id: id(1), username: 'dueno', displayName: 'Dueño', role: 'owner' } as const;

export const PRODUCT = {
  id: id(100),
  name: 'Arroz',
  slug: 'arroz',
  categoryId: null,
  sku: null,
  unit: 'lb',
  description: null,
  lifecycle: 'active',
  online: true,
  averageCost: 19500,
  lastCost: 19500,
  price: 26000,
  offerPrice: null,
  offer: { active: false, percent: null },
  onHand: 40000,
  reserved: 0,
  imageUrl: null,
  artKey: 'rice',
  rev: 1,
} as const;
