import { createBrowserRouter } from 'react-router-dom';
import HomePage from '@pages/HomePage';
import TutorialPage from '@pages/TutorialPage';
import SpeedTestPage from '@pages/SpeedTestPage';
import DashboardPage from '@pages/DashboardPage';

/**
 * Application route definitions.
 * All routes share the same shell layout (header, nav) defined in App.tsx.
 *
 * /             → HomePage    (language picker + overview)
 * /tutorial     → TutorialPage (typing tutorial with virtual keyboard)
 * /speed-test   → SpeedTestPage (timed typing test)
 * /dashboard    → DashboardPage (user progress & session history)
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/tutorial',
    element: <TutorialPage />,
  },
  {
    path: '/speed-test',
    element: <SpeedTestPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
]);
