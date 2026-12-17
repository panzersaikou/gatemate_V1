import assert from 'node:assert/strict';
import test from 'node:test';
import { loadDemoRoutes } from '../src/integrations/airport/demo.ts';
import { createRouteLoader } from '../src/integrations/airport/http.ts';
import { progress } from '../src/navigation/routes.ts';

test('each gate has its own route and ETA', async () => {
  const routes = await loadDemoRoutes();
  assert.deepEqual(
    routes.map((route) => [route.gate, progress(route, 0).minutes]),
    [
      ['B12', 4],
      ['B16', 5],
      ['B20', 6],
    ],
  );
  assert.equal(new Set(routes.map((route) => route.id)).size, routes.length);
});

test('manual confirmations reduce remaining distance and end guidance', async () => {
  const [route] = await loadDemoRoutes();
  assert.deepEqual(
    [0, 1, 2, 3].map((i) => progress(route, i).meters),
    [240, 160, 70, 0],
  );
  assert.equal(progress(route, 1).current.direction, 'right');
  assert.deepEqual(progress(route, 3), { current: null, arrived: true, meters: 0, minutes: 0 });
  for (const i of [-1, 1.5, 4]) assert.throws(() => progress(route, i), RangeError);
});

test('passes cancellation to the request and decodes successful JSON', async () => {
  const { signal } = new AbortController();
  const load = createRouteLoader(
    async (received) => {
      assert.equal(received, signal);
      return Response.json({ paths: [] });
    },
    (json) => json.paths,
  );
  assert.deepEqual(await load(signal), []);
});

test('HTTP errors do not reach the decoder or silently fall back to demo routes', async () => {
  const load = createRouteLoader(async () => new Response(null, { status: 401 }), assert.fail);
  await assert.rejects(load(new AbortController().signal), /HTTP 401/);
});

test('invalid response data propagates the decoder error', async () => {
  const load = createRouteLoader(
    async () => Response.json({}),
    () => {
      throw new Error('missing paths');
    },
  );
  await assert.rejects(load(new AbortController().signal), /missing paths/);
});
