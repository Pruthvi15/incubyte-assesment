import type { RouteObject } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { LandingPage } from './Landing';
import { SalariesPage } from './Salaries';
import { InsightsPage } from './Insights';
import { NotFoundPage } from './NotFound/NotFoundPage';

/**
 * Central route table. Each top-level route maps to a folder under `src/routes/`.
 * Add a new page by creating a folder here and appending a child route.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'salaries', element: <SalariesPage /> },
      { path: 'insights', element: <InsightsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
