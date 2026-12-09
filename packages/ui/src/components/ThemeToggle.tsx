import { Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/cn';

export type ThemeChoice = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'qb-theme';

/** Inline in <head> before paint so a stored choice never flashes the other theme. */
export const themeInitScript = `try{var t=localStorage.getItem('${STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

const OPTIONS: Array<{ value: ThemeChoice; label: string; Icon: typeof Sun }> = [
  { value: 'system', label: 'Tema del sistema', Icon: Monitor },
  { value: 'light', label: 'Tema claro', Icon: Sun },
  { value: 'dark', label: 'Tema oscuro', Icon: Moon },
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
      className={cn('inline-flex rounded-control', className)}
    >
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={choice === value}
          aria-label={label}
          title={label}
          onClick={() => select(value)}
          className={cn(
            'grid size-control place-items-center rounded-control transition-colors duration-150',
            choice === value ? 'bg-accent-soft text-accent-text' : 'text-ink-faint hover:text-ink',
          )}
        >
          <Icon className="size-[1.125rem]" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
