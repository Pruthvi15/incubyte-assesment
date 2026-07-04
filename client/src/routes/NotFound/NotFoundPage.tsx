import { Link } from 'react-router-dom';
import { Button } from '../../components/base';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <p className="text-5xl font-bold text-primary-600">404</p>
      <p className="text-neutral-500">This page could not be found.</p>
      <Button asChild variant="secondary">
        <Link to="/">Back home</Link>
      </Button>
    </div>
  );
}
