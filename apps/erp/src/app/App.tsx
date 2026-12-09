import { useEffect } from 'react';
import { ClipboardList, Package, ShoppingCart, Wallet } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { expireSession, LoginScreen, useSession } from '../features/auth';
import { startSync, SyncPhase, useSyncState } from '../features/sync';
import { ComingSoon, type ComingSoonProps } from './screens/ComingSoon';
import { MoreScreen } from './screens/MoreScreen';
import { Shell } from './shell/Shell';

/** The sections still to come (phase 5): what each will hold. */
const SECTIONS: ReadonlyArray<ComingSoonProps & { path: string }> = [
  {
    path: 'vender',
    title: 'Vender',
    lead: 'Las ventas del mostrador.',
    Icon: ShoppingCart,
    children: 'Aquí se registrarán las ventas, también sin conexión, con su cobro en la caja.',
  },
  {
    path: 'productos',
    title: 'Productos',
    lead: 'El catálogo de la tienda.',
    Icon: Package,
    children: 'Los productos con sus precios, costes y existencias, y las compras que los reponen.',
  },
  {
    path: 'pedidos',
    title: 'Pedidos',
    lead: 'Las reservas de la tienda en línea.',
    Icon: ClipboardList,
    children: 'Los pedidos que llegan de la tienda, para prepararlos y entregarlos.',
  },
  {
    path: 'caja',
    title: 'Caja',
    lead: 'El efectivo del día.',
    Icon: Wallet,
    children: 'La apertura, las entradas y salidas, los arqueos y el cierre del día.',
  },
];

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

/** The ERP: the sign-in until there is a session, then the sections inside the shell. */
export function App() {
  const session = useSession();
  useSyncWhileSignedIn(session.status === 'signed_in');

  if (session.status === 'loading') return null;
  if (session.status === 'signed_out') return <LoginScreen />;
  if (session.status === 'expired') return <LoginScreen expiredFor={session.me} />;
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Navigate to="/vender" replace />} />
          {SECTIONS.map(({ path, ...section }) => (
            <Route key={path} path={path} element={<ComingSoon {...section} />} />
          ))}
          <Route path="mas" element={<MoreScreen />} />
          <Route path="*" element={<Navigate to="/vender" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
