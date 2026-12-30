import express, { type ErrorRequestHandler } from 'express';
import type { Pool } from 'pg';
import { ApiError, invalidInput } from './errors.ts';
import { limitPosts } from './limit-posts.ts';
import { createRoutes } from './routes.ts';

/** The one place that turns problems into answers. It never shows SQL or a stack trace. */
const answerErrors: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  let problem = error;
  if (error?.type === 'entity.parse.failed') {
    problem = invalidInput('The request is not valid JSON.');
  }
  if (!(problem instanceof ApiError)) {
    console.error(
      'Unexpected error:',
      error instanceof Error ? error.message : 'unknown error',
    );
    problem = new ApiError(
      500,
      'SERVER_ERROR',
      'Something went wrong on our side. Try again.',
    );
  }
  const { status, code, message } = problem as ApiError;
  res.status(status).json({ error: { code, message } });
};

export function createApp(pool: Pool, postsPerMinute = 60) {
  const app = express();
  app.disable('x-powered-by');
  // The website passes requests on, so the visitor's address is one step back.
  app.set('trust proxy', 1);

  app.use(limitPosts(postsPerMinute));
  app.use(express.json());
  app.use('/api', createRoutes(pool));
  app.use(() => {
    throw new ApiError(404, 'NOT_FOUND', 'There is nothing at this address.');
  });
  app.use(answerErrors);
  return app;
}
