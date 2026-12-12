import { Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/cn';

export type ThemeChoice = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'qb-theme';

/** Inline in <head> before paint so a stored choice never flashes the other theme. */
export const themeInitScript = `try{var t=localStorage.getItem('${STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

const OPTIONS: Array<{ value: ThemeChoice; label: string; Icon: typeof Sun }> = [
  { value: 'system', label: 'Sistema', Icon: Monitor },
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Oscuro', Icon: Moon },
];

/** Three-way theme switch (system, light, dark), persisted on this device. */
export function ThemeToggle({ className }: { className?: string }) {
  // Read once from <html>, where `themeInitScript` put the stored choice before paint. Only the
  // ERP shows the toggle, and it renders in the browser alone (no server markup to match).
  const [choice, setChoice] = useState<ThemeChoice>(() => {
    const stored = document.documentElement.dataset.theme;
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  });

  const select = (next: ThemeChoice) => {
    setChoice(next);
    const root = document.documentElement;
    if (next === 'system') {
      delete root.dataset.theme;
      localStorage.removeItem(STORAGE_KEY);
    } else {
      root.dataset.theme = next;
      localStorage.setItem(STORAGE_KEY, next);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className={cn('inline-flex rounded-control border border-line-control p-0.5', className)}
    >
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={choice === value}
          onClick={() => select(value)}
          className={cn(
            'inline-flex h-11 items-center gap-1.5 rounded-[calc(var(--radius-control)-2px)] px-3 text-small font-semibold transition-colors duration-150',
            choice === value ? 'bg-accent-soft text-accent-text' : 'text-ink-muted hover:text-ink',
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
