import { createRequestHandler, RouterContextProvider } from 'react-router';
import { INDEXABLE } from '../app/lib/shop';
import { workerContext } from '../app/lib/worker';

const requestHandler = createRequestHandler(
  () => import('virtual:react-router/server-build'),
  import.meta.env.MODE,
);

export default {
  async fetch(request, env, ctx) {
    // Loaders reach the API binding through this context.
    const context = new RouterContextProvider();
    context.set(workerContext, { env, ctx });
    const response = await requestHandler(request, context);
    if (INDEXABLE) return response;
    // A fresh Response: the handler's headers may be immutable.
    const marked = new Response(response.body, response);
    marked.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return marked;
  },
} satisfies ExportedHandler<Env>;
