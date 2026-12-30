import type { RequestHandler } from 'express';
import { tooManyRequests } from './errors.ts';

const MINUTE = 60_000;

/**
 * Lets each visitor send only so many POST requests a minute.
 * shortcut: counts in memory, so each server counts for itself. Use a shared
 * store when the demo gets real traffic.
 */
export function limitPosts(perMinute: number): RequestHandler {
  let counts = new Map<string, number>();
  let started = Date.now();

  return (req, _res, next) => {
    if (req.method !== 'POST') return next();
    if (Date.now() - started > MINUTE) {
      counts = new Map();
      started = Date.now();
    }
    const visitor = req.ip ?? 'unknown';
    const count = (counts.get(visitor) ?? 0) + 1;
    counts.set(visitor, count);
    next(count > perMinute ? tooManyRequests() : undefined);
  };
}
