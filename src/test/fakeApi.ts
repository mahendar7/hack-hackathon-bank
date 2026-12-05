import { vi } from 'vitest';

type Reply = { status?: number; body: unknown };

/**
 * Replaces fetch with a fake API. The handler receives the requested URL and
 * returns the reply; every requested URL is recorded in the returned array.
 */
export function fakeApi(handler: (url: URL) => Reply) {
  const requests: URL[] = [];
  vi.stubGlobal('fetch', async (input: Request) => {
    const url = new URL(input.url);
    requests.push(url);
    const { status = 200, body } = handler(url);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  });
  return requests;
}
