import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client. Mounted once at the app root (`main.tsx`) so
 * every hook reads from and writes to the same cache.
 *
 * Defaults tuned for this app: keep list results fresh for 30s (avoids refetch
 * storms while scrolling), retry once on transient failures, and don't refetch
 * on window focus (the data isn't that volatile for an HR tool).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
