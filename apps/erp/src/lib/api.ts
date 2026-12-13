/**
 * The ERP's only door to the network: JSON over fetch with the session cookie. Features call it
 * from their `api/` folder, never from components (offline is the normal case).
 */
const API_URL: string =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:8787' : 'https://qb-api.aggiovato.dev');

/** The server answered with an error: its status and the code the API sends (`{ code }`). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(`${status} ${code}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** The server could not be reached: no connection, or it did not answer. */
export class OfflineError extends Error {
  constructor(cause: unknown) {
    super('The API could not be reached', { cause });
    this.name = 'OfflineError';
  }
}

const codeOf = async (response: Response) => {
  const body: unknown = await response.json().catch(() => undefined);
  return body && typeof body === 'object' && 'code' in body && typeof body.code === 'string'
    ? body.code
    : 'unknown';
};

/** Calls the API and returns its JSON (undefined for an empty answer); throws on any failure. */
export async function apiFetch(
  path: string,
  { json, ...init }: RequestInit & { json?: unknown } = {},
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      ...(json !== undefined && { method: init.method ?? 'POST', body: JSON.stringify(json) }),
      // JSON says so; a form (a photo) lets the browser write its own boundary.
      headers: {
        ...(json !== undefined && { 'Content-Type': 'application/json' }),
        ...init.headers,
      },
      credentials: 'include',
    });
  } catch (error) {
    throw new OfflineError(error);
  }
  if (!response.ok) throw new ApiError(response.status, await codeOf(response));
  return response.status === 204 ? undefined : response.json();
}
