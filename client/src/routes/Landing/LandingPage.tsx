import { Link } from 'react-router-dom';
import { Button, Card } from '../../components/base';
import { ApiStatus } from '../../components/ApiStatus';

/**
 * Landing page — entry point for the HR user. Boilerplate content only.
 */
export function LandingPage() {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col items-start gap-4 py-8">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
            Employee Management System
          </span>
          <ApiStatus />
        </div>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-neutral-900">
          Manage salaries and answer pay questions — in one place.
        </h1>
        <p className="max-w-xl text-neutral-500">
          Update compensation for your employees, then slice and dice the data to
          understand how the organization pays. Built for HR.
        </p>
        <div className="flex gap-3">
          <Button asChild size="lg">
            <Link to="/salaries">Manage salaries</Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link to="/insights">View insights</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card
          title="Salaries"
          description="Create, modify and delete salary records. Search & filter across 10K+ employees."
        />
        <Card
          title="Insights"
          description="Slice and dice compensation data with charts (Recharts) and a data grid (AG Grid)."
        />
      </section>
    </div>
  );
}
