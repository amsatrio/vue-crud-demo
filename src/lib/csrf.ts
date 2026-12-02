const CSRF_HEADER = 'X-Csrf-Token';
const CSRF_COOKIE_NAMES = ['__Host-csrf_', 'csrf_'];
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const nativeFetch = globalThis.fetch.bind(globalThis);

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const cookie = part.trim();
    if (cookie.startsWith(prefix)) {
      return decodeURIComponent(cookie.slice(prefix.length));
    }
  }
  return null;
}

function readCsrfToken(): string | null {
  for (const name of CSRF_COOKIE_NAMES) {
    const token = readCookie(name);
    if (token) return token;
  }
  return null;
}

async function bootstrapCsrf(input: RequestInfo | URL, init: RequestInit): Promise<void> {
  const response = await nativeFetch(input, {
    ...init,
    method: 'GET',
    body: undefined,
    headers: undefined,
    credentials: 'include',
  });
  await response.arrayBuffer();
}

export async function csrfFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? 'GET').toUpperCase();
  const safe = SAFE_METHODS.has(method);

  if (!safe && !readCsrfToken()) {
    await bootstrapCsrf(input, init);
  }

  const headers = new Headers(init.headers);
  const token = readCsrfToken();
  if (token && !safe) {
    headers.set(CSRF_HEADER, token);
  }

  return nativeFetch(input, {
    ...init,
    credentials: 'include',
    headers,
  });
}
