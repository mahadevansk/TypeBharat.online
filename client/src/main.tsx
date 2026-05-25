import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Bootstrap language registry — must import before App renders
import '@languages/index';
import './app/index.css';
import App from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
