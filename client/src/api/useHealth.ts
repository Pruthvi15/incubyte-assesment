import { useEffect, useState } from 'react';
import { api } from './client';
import type { components } from './schema';

type HealthResponse = components['schemas']['HealthResponse'];

type State =
  | { status: 'loading' }
  | { status: 'ok'; data: HealthResponse }
  | { status: 'error'; message: string };

/**
 * Fetches `GET /health` from the API on mount using the typed client.
 * Demonstrates the client ↔ server wiring end to end.
 */
export function useHealth(): State {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    api
      .GET('/health')
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setState({ status: 'error', message: 'API unreachable' });
        } else {
          setState({ status: 'ok', data });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', message: 'API unreachable' });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
