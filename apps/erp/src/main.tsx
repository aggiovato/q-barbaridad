import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { loadSession } from './features/auth';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');

// The stored session is read before the first render, so a signed-in device never flashes the
// sign-in screen.
void loadSession().then(() =>
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
