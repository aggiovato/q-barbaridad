import { Logo, ThemeToggle } from '@qb/ui/components';

/** App shell placeholder until the first feature (sales) lands. */
export function App() {
  return (
    <div className="min-h-dvh">
      <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4">
        <Logo detailed={false} className="text-lead" />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="text-heading font-bold">Gestión</h1>
        <p className="mt-2 text-ink-muted">Ventas, productos, caja y estadísticas llegarán aquí.</p>
      </main>
    </div>
  );
}
