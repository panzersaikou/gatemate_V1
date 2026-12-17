import type { LoadRoutes, Route } from '../../navigation/routes';

// Plug in a request (including authentication) and a validating decoder
// once the partner provides the actual endpoint and response schema.
export function createRouteLoader(
  request: (signal: AbortSignal) => Promise<Response>,
  decode: (json: unknown) => readonly Route[],
): LoadRoutes {
  return async (signal) => {
    const response = await request(signal);
    if (!response.ok) {
      throw new Error('Airport API returned HTTP ' + response.status);
    }
    return decode(await response.json());
  };
}
