import { useEffect } from 'react';
import { can } from '@qb/domain';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { expireSession, LoginScreen, useMe, useSession } from '../features/auth';
import { HomeScreen } from '../features/home';
import { ProductFormScreen, ProductsScreen } from '../features/products';
import { SellScreen, TodaySalesScreen } from '../features/sales';
import { startSync, SyncPhase, useSyncState } from '../features/sync';
import { NAV } from './nav';
import { ComingSoon } from './screens/ComingSoon';
import { MoreScreen } from './screens/MoreScreen';
import { Shell } from './shell/Shell';

/**
 * Runs sync while someone is signed in, and ends the session when the server no longer accepts
 * it. Here, not in either feature, so `auth` and `sync` never import each other.
 */
function useSyncWhileSignedIn(signedIn: boolean) {
  const { phase } = useSyncState();
  useEffect(() => (signedIn ? startSync() : undefined), [signedIn]);
  useEffect(() => {
    if (phase === SyncPhase.SignedOut) expireSession();
  }, [phase]);
}

/** Whether who is signed in edits the range (the owner) or only reads it. */
function useEditsRange() {
  const me = useMe();
  return me !== undefined && can(me.role, 'product.edit');
}

function Sell() {
  const me = useMe();
  return me ? <SellScreen userId={me.id} /> : null;
}

function Home() {
  return <HomeScreen editsRange={useEditsRange()} />;
}

function Products() {
  return <ProductsScreen editable={useEditsRange()} />;
}

function ProductPage() {
  return <ProductFormScreen editable={useEditsRange()} />;
}

/**
 * The signed-in app's routes, inside the shell. A data router, so a screen can hold a navigation
 * while it has unsaved work (`useBlocker`). Screens read who is signed in themselves.
 */
const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { index: true, element: <Home /> },
      { path: 'vender', element: <Sell /> },
      { path: 'vender/hoy', element: <TodaySalesScreen /> },
      { path: 'productos', element: <Products /> },
      { path: 'productos/nuevo', element: <ProductPage /> },
      { path: 'productos/:id', element: <ProductPage /> },
      ...NAV.flatMap(({ to, label, Icon, soon }) =>
        soon
          ? [
              {
                path: to.slice(1),
                element: (
                  <ComingSoon title={label} lead={soon.lead} Icon={Icon}>
                    {soon.holds}
                  </ComingSoon>
                ),
              },
            ]
          : [],
      ),
      { path: 'mas', element: <MoreScreen /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

/** The ERP: the sign-in until there is a session, then the sections inside the shell. */
export function App() {
  const session = useSession();
  useSyncWhileSignedIn(session.status === 'signed_in');

  if (session.status === 'loading') return null;
  if (session.status === 'signed_out') return <LoginScreen />;
  if (session.status === 'expired') return <LoginScreen expiredFor={session.me} />;
  return <RouterProvider router={router} />;
}
