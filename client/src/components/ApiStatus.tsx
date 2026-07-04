import { useHealth } from '../api/useHealth';
import { cn } from '../lib/cn';

/**
 * Small badge that pings the API's /health endpoint via the typed client and
 * shows connection status. Proves the client ↔ server wiring is working.
 */
export function ApiStatus() {
  const state = useHealth();

  const dot =
    state.status === 'ok'
      ? 'bg-success'
      : state.status === 'error'
        ? 'bg-danger'
        : 'bg-warning animate-pulse';

  const label =
    state.status === 'ok'
      ? `API connected · db ${state.data.database}`
      : state.status === 'error'
        ? 'API offline'
        : 'Checking API…';

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
      <span className={cn('h-2 w-2 rounded-full', dot)} />
      {label}
    </span>
  );
}
