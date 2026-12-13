import { ViewTransition } from 'react';
import {
  isRouteErrorResponse,
  Link,
  useLocation,
  useRouteLoaderData,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';
import { buttonClass, EmptyState } from '@qb/ui/components';
import { META_THEME_COLOR } from '@qb/ui/meta-colors';
import { INDEXABLE } from './lib/shop';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { UtilityBar } from './components/layout/UtilityBar';
import { EMPTY_NAV, shopNav } from './features/catalog';
import { loadCatalog } from './features/catalog/index.server';
import { MobileOrderBar, OrderToast } from './features/order';
import { OfflineNotice, useServiceWorker } from './features/pwa';
import type { Route } from './+types/root';
import './app.css';

/**
 * What every page's menus need: the categories and their counts. If the catalogue cannot be read,
 * the menus go empty and the page's own loader reports the problem (or the page needs none).
 */
export async function loader({ context }: Route.LoaderArgs) {
  try {
    // `at`: when these prices were read, said when a copy kept offline is shown.
    return { nav: shopNav(await loadCatalog(context)), at: Date.now() };
  } catch (error) {
    console.error('The catalogue could not be read for the menus', error);
    return { nav: EMPTY_NAV, at: Date.now() };
  }
}

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/manifest.webmanifest' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // Light only for now: the owner switched dark mode off until it is reviewed. `data-theme`
    // pins the tokens to their light side whatever the system preference.
    <html lang="es" data-theme="light">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={META_THEME_COLOR.light} />
        {!INDEXABLE && <meta name="robots" content="noindex, nofollow" />}
        <Meta />
        <Links />
      </head>
      <body className="flex flex-col">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** The store chrome around every page, error pages included. */
function Shell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const savedAt = useRouteLoaderData<typeof loader>('root')?.at;
  useServiceWorker();
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-control bg-surface px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <UtilityBar />
      <SiteHeader />
      {/*
        A new page (pathname) swaps in with a short fade and rise (base.css); the header and awning
        stay still, and named pieces inside (side columns, product art) keep their own continuity.
        Keyed enter/exit rather than `update`: filters (search params), prefetch links and other
        updates inside the page must not replay the page entrance.
      */}
      <ViewTransition key={pathname} default="none" enter="page-swap" exit="page-swap">
        <main id="contenido" className="flex-1 px-4 pt-12 sm:px-6 sm:pt-14 xl:px-8">
          {/* Under the awning, as the page's first line: never covered by its scallops. */}
          <OfflineNotice savedAt={savedAt} className="mb-6" />
          {children}
        </main>
      </ViewTransition>
      <SiteFooter />
      <MobileOrderBar />
      <OrderToast />
    </>
  );
}

export default function App() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let details = 'Algo salió mal. Vuelve a intentarlo en un momento.';
  if (isRouteErrorResponse(error) && error.status === 404) {
    details = 'Esta página no existe o se ha movido.';
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
  }
  return (
    <Shell>
      <EmptyState
        title="¡Qué barbaridad!"
        action={
          <Link to="/catalogo" className={buttonClass('primary', 'lg')}>
            Ir al catálogo
          </Link>
        }
        className="mx-auto max-w-xl"
      >
        {details}
      </EmptyState>
    </Shell>
  );
}
