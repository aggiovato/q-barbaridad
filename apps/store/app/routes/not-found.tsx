import { data } from 'react-router';

/** Catch-all: hands unknown paths to the root error boundary as a 404. */
export function loader() {
  throw data('No encontrado', { status: 404 });
}

export default function NotFound() {
  return null;
}
