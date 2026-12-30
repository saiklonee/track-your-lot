import type { Pool } from 'pg';
import request from 'supertest';
import { expect, test, vi } from 'vitest';
import { createApp } from '../src/create-app.ts';
import { readEnv } from '../src/env.ts';

const poolThat = (query: () => Promise<unknown>) =>
  ({ query }) as unknown as Pool;

test('health is ok when the database answers', async () => {
  const app = createApp(poolThat(async () => {}));
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok', database: 'ok' });
});

test('health is 503 when the database does not answer', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const app = createApp(poolThat(() => Promise.reject(new Error('down'))));
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(503);
  expect(res.body).toEqual({ status: 'error', database: 'error' });
});

test('startup check names every missing variable', () => {
  expect(() => readEnv({ DATABASE_URL: '' })).toThrow('DATABASE_URL, API_PORT');
});

test('a visitor who sends too many changes has to wait', async () => {
  const app = createApp(
    poolThat(async () => {}),
    1,
  );
  const post = () => request(app).post('/api/nothing');
  expect((await post()).status).toBe(404);
  const res = await post();
  expect(res.status).toBe(429);
  expect(res.body.error.code).toBe('TOO_MANY_REQUESTS');
});
