import { afterEach } from 'vitest';

// Testing Library unmounts after each test only when the runner exposes globals; ours does not.
afterEach(async () => {
  if (typeof document === 'undefined') return;
  const { cleanup } = await import('@testing-library/react');
  cleanup();
});
