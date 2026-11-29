import type { RouteObject } from 'react-router-dom';
import HomePage from '@pages/HomePage';
import VisionPage from '@pages/VisionPage';
import TutorialPage from '@pages/TutorialPage';
import KidsPage from '@pages/KidsPage';
import SpeedTestPage from '@pages/SpeedTestPage';
import DashboardPage from '@pages/DashboardPage';
import ProfilePage from '@pages/ProfilePage';
import PrivacyPolicyPage from '@pages/PrivacyPolicyPage';
import NotFoundPage from '@pages/NotFoundPage';

export const appRouteChildren: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: 'vision', element: <VisionPage /> },
  { path: 'tutorial', element: <TutorialPage /> },
  { path: 'kids', element: <KidsPage /> },
  { path: 'speed-test', element: <SpeedTestPage /> },
  { path: 'dashboard', element: <DashboardPage /> },
  { path: 'profile', element: <ProfilePage /> },
  { path: 'privacy', element: <PrivacyPolicyPage /> },
  { path: 'privacy-policy', element: <PrivacyPolicyPage /> },
  { path: 'about', element: <VisionPage /> },
  { path: 'intro', element: <VisionPage /> },
  { path: 'tamil99', element: <VisionPage /> },
  { path: '*', element: <NotFoundPage /> },
];

