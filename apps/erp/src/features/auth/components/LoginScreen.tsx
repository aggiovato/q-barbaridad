import { useActionState } from 'react';
import { Awning, Button, Logo, panelClass, TextField, cn, plural } from '@qb/ui/components';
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
    <div className="flex min-h-dvh flex-col bg-canvas">
      <title>{pageTitle('Entrar')}</title>
      {/* The store's front: the logo on white with the awning as its edge. */}
      <header className="relative z-10 bg-surface pt-[env(safe-area-inset-top)]">
        <div className="flex h-16 items-center justify-center px-4 sm:h-20">
          <Logo className="h-10 sm:h-12" />
        </div>
        <Awning className="absolute top-full sm:hidden" stripe={32} />
        <Awning className="absolute top-full hidden sm:block" stripe={48} />
      </header>
      <main className="grid flex-1 place-items-start justify-items-center px-4 pt-12 pb-10 sm:place-items-center sm:pt-20">
        <div className={cn(panelClass('lg'), 'w-full max-w-md sm:p-8')}>
          <h1 className="text-heading font-bold">Entrar</h1>
          <p className="mt-2 text-ink-muted">
            {expiredFor
              ? `Tu sesión caducó, ${expiredFor.displayName}. Tus cambios siguen en este dispositivo y se enviarán al entrar.`
              : 'Gestión de la tienda: ventas, productos, pedidos y caja.'}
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
              <p
                role="alert"
                className="rounded-control bg-danger-soft px-3 py-2 text-small text-danger"
              >
                {error}
              </p>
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
