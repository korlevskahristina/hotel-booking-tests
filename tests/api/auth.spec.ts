import { test, expect } from '../../src/fixtures';
import { env } from '../../src/utils/env';

test.describe('Auth', () => {
  test('health check: API is up @smoke', async ({ api }) => {
    expect((await api.ping()).status()).toBe(201); // Restful Booker answers /ping with 201
  });

  test('valid credentials return a token @smoke', async ({ api }) => {
    const res = await api.createToken(env.apiUser, env.apiPassword);
    expect(res.status()).toBe(200);
    expect((await res.json()).token).toMatch(/^\w{10,}$/);
  });

  test('invalid credentials do not return a token', async ({ api }) => {
    const res = await api.createToken(env.apiUser, 'wrong');
    const body = await res.json();
    expect(body).toEqual({ reason: 'Bad credentials' });
    expect(body).not.toHaveProperty('token');
  });

  test('invalid credentials return 401', async ({ api }) => {
    test.fail(true, 'BUG-001: /auth returns 200 OK for bad credentials');
    const res = await api.createToken(env.apiUser, 'wrong');
    expect(res.status()).toBe(401);
  });
});
