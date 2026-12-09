import { createRequestHandler } from 'react-router';
import { INDEXABLE } from '../app/lib/shop';

const requestHandler = createRequestHandler(
  () => import('virtual:react-router/server-build'),
  import.meta.env.MODE,
);

export default {
  async fetch(request) {
    const response = await requestHandler(request);
    if (INDEXABLE) return response;
    // A fresh Response: the handler's headers may be immutable.
    const marked = new Response(response.body, response);
    marked.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return marked;
  },
} satisfies ExportedHandler<Env>;
