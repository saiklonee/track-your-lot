import request from 'supertest';
import { expect, test, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { readEnv } from '../src/env.ts';

test('health is ok when the database answers', async () => {
  const res = await request(createApp(async () => {})).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok', database: 'ok' });
});

test('health is 503 when the database does not answer', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const app = createApp(() => Promise.reject(new Error('down')));
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(503);
  expect(res.body).toEqual({ status: 'error', database: 'error' });
});

test('startup check names every missing variable', () => {
  expect(() => readEnv({ DATABASE_URL: '' })).toThrow('DATABASE_URL, API_PORT');
});
