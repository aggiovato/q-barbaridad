import { useActionState } from 'react';
import { CloudOff, ShoppingCart, Store } from 'lucide-react';
import { Button, Logo, panelClass, TextField, WaveEdge, cn, plural } from '@qb/ui/components';
import { Callout } from '../../../components/Callout';
import { pageTitle } from '../../../lib/page-title';
import { signIn } from '../actions/sign-in';
import type { SignInFailure } from '../auth.types';

function explain(failure: SignInFailure): string {
  switch (failure.reason) {
    case 'wrong_credentials':
      return 'Usuario o contraseña incorrectos.';
    case 'too_many_attempts':
      return 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
    case 'offline':
      return 'Sin conexión. Para entrar hace falta internet; luego la app funciona sin ella.';
    case 'pending_from_other':
      return `En este dispositivo hay ${plural(failure.pending, 'cambio', 'cambios')} de ${failure.name} sin enviar. Que ${failure.name} entre y sincronice antes.`;
    case 'failed':
      return 'No se pudo entrar. Vuelve a probar en un momento.';
  }
}

/** What the tool does, beside the form: true of the ERP, no shop data. */
const POINTS = [
  { Icon: ShoppingCart, text: 'Vende en el mostrador, con o sin conexión.' },
  { Icon: Store, text: 'Precios, existencias y pedidos de la tienda en línea en un solo sitio.' },
  {
    Icon: CloudOff,
    text: 'Todo se guarda en el dispositivo y se envía solo al volver la conexión.',
  },
] as const;

interface LoginState {
  username: string;
  error: string | undefined;
}

export interface LoginScreenProps {
  /** Set when the session expired: their name is filled in and their data waits on the device. */
  expiredFor?: { username: string; displayName: string };
}

/** Sign-in: the only screen without a session, and the only one that needs a connection. */
export function LoginScreen({ expiredFor }: LoginScreenProps) {
  // React resets the form after its action: the state carries the username back, so an error
  // costs only the password.
  const [state, submit, pending] = useActionState(
    async (_: LoginState, form: FormData): Promise<LoginState> => {
      const username = String(form.get('username'));
      const result = await signIn(username, String(form.get('password')));
      return { username, error: result.ok ? undefined : explain(result) };
    },
    { username: expiredFor?.username ?? '', error: undefined },
  );
  const { error } = state;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas lg:grid lg:grid-cols-[minmax(24rem,2fr)_3fr]">
      <title>{pageTitle('Entrar')}</title>
      {/*
        The shop's mark on the deep teal, with Caja Clara's circles drifting behind: a band on
        phones and tablets, the left column from 1024 px. Its wavy edge drifts slowly into the
        light side (still under reduced motion). No shop data here: anyone with the link sees it.
      */}
      <header className="relative z-10 bg-band pt-[env(safe-area-inset-top)] text-on-chrome lg:min-h-dvh">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <span className="animate-drift absolute -top-24 -right-16 size-72 rounded-full border-2 border-[color-mix(in_oklab,var(--color-on-chrome)_22%,transparent)] lg:-top-32 lg:-right-24 lg:size-[28rem]" />
          <span className="animate-drift stripes absolute -bottom-20 -left-16 size-48 text-[color-mix(in_oklab,var(--color-on-chrome)_18%,transparent)] [animation-delay:-14s] max-lg:hidden lg:size-72" />
          <span className="animate-drift absolute bottom-24 left-1/2 size-24 rounded-full bg-[color-mix(in_oklab,var(--color-on-chrome)_8%,transparent)] [animation-delay:-26s] max-lg:hidden" />
        </div>
        <div className="relative flex flex-col items-center gap-2 px-6 pt-8 pb-6 text-center lg:h-full lg:items-start lg:justify-center lg:gap-6 lg:px-14 lg:text-left xl:px-20">
          <Logo tone="inverse" alt="Q’Barbaridad" className="h-10 sm:h-12 lg:h-16" />
          <p className="text-small font-semibold tracking-[0.12em] text-on-chrome uppercase">
            Gestión de la tienda
          </p>
          <ul className="mt-6 grid max-w-sm gap-4 text-on-chrome max-lg:hidden">
            {POINTS.map(({ Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-on-chrome)_12%,transparent)]">
                  <Icon aria-hidden="true" className="size-[1.125rem] text-on-chrome-strong" />
                </span>
                <span className="pt-1.5">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <WaveEdge from="top" className="top-full lg:hidden" />
        <WaveEdge from="left" className="left-full max-lg:hidden" />
      </header>
      <main className="grid flex-1 place-items-start justify-items-center px-4 pt-16 pb-10 sm:place-items-center sm:pt-20 lg:pl-16">
        <div className={cn(panelClass('lg'), 'w-full max-w-md sm:p-8')}>
          <h1 className="text-heading font-bold">Entrar</h1>
          <p className="mt-2 text-ink-muted">
            {expiredFor
              ? `Tu sesión caducó, ${expiredFor.displayName}. Tus cambios siguen en este dispositivo y se enviarán al entrar.`
              : 'Ventas, productos, pedidos y caja de la tienda.'}
          </p>
          <form action={submit} className="mt-6 grid gap-4">
            <TextField
              label="Usuario"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              defaultValue={state.username}
              readOnly={expiredFor !== undefined}
            />
            <TextField
              label="Contraseña"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            {error && (
              <Callout tone="danger" role="alert">
                {error}
              </Callout>
            )}
            <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
              {pending ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
