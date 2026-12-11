/**
 * @jest-environment node
 */
import type { Env } from '../env';
import worker from '../index';

function makeEnv() {
  const assetsFetch = jest.fn().mockResolvedValue(new Response('asset'));
  const env: Env = {
    ASSETS: { fetch: assetsFetch },
    EMAIL: { send: jest.fn() },
  };
  return { env, assetsFetch };
}

describe('worker routing', () => {
  it('serves non-API paths from static assets', async () => {
    const { env, assetsFetch } = makeEnv();

    const response = await worker.fetch(new Request('https://aglflorida.com/about'), env);

    expect(assetsFetch).toHaveBeenCalledTimes(1);
    expect(await response.text()).toBe('asset');
  });

  it.each(['/api/contact', '/api/contact?source=footer'])(
    'handles %s in the Worker instead of assets',
    async (path) => {
      const { env, assetsFetch } = makeEnv();

      await worker.fetch(new Request(`https://aglflorida.com${path}`, { method: 'POST' }), env);

      expect(assetsFetch).not.toHaveBeenCalled();
    },
  );

  it.each(['/api/other', '/api/contact/'])('serves %s from assets', async (path) => {
    const { env, assetsFetch } = makeEnv();

    await worker.fetch(new Request(`https://aglflorida.com${path}`), env);

    expect(assetsFetch).toHaveBeenCalledTimes(1);
  });
});
