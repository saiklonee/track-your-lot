import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// Next.js only reads .env from its own folder; ours is at the repository root.
const envFile = path.resolve(process.cwd(), '../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const { API_URL } = process.env;
if (!API_URL) {
  throw new Error(
    'Missing or invalid environment variables: API_URL. See .env.example.',
  );
}

const nextConfig: NextConfig = {
  // These two stop "next dev" from writing AGENTS.md into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ['@track-your-lot/shared'],
  rewrites: async () => [
    { source: '/api/:path*', destination: `${API_URL}/api/:path*` },
  ],
};

export default nextConfig;
