'use client';

import { useQuery } from '@tanstack/react-query';
import { healthSchema } from '@track-your-lot/shared';

export default function Page() {
  const { data, isPending } = useQuery({
    queryKey: ['health'],
    // A 503 also carries a health answer, so the status code is not checked here.
    queryFn: async () =>
      healthSchema.parse(await (await fetch('/api/health')).json()),
  });

  return (
    <main className="p-4">
      <h1>API health</h1>
      <p role="status">
        {data
          ? `Status: ${data.status}, database: ${data.database}`
          : isPending
            ? 'Loading'
            : 'The API did not answer'}
      </p>
    </main>
  );
}
