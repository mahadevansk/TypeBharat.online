import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Bootstrap language registry — must import before App renders
import '@languages/index';
// Run localStorage migration early (TypeIndia → TypeBharat backward compat)
import { runLocalStorageMigration } from '@shared/lib/localStorageMigration';
runLocalStorageMigration();
import './app/index.css';
import App from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
