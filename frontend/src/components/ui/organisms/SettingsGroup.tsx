import { useId } from 'react';
import { cn } from '@/lib/cn';

type SettingsGroupProps = {
  title: string;
  // Setting rows
  children: React.ReactNode;
  className?: string;
};

/* ══ SETTINGSGROUP · una sección de Configuración: título en mayúsculas y sus filas ══ */

export function SettingsGroup({ title, children, className }: SettingsGroupProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className={cn('flex flex-col gap-3', className)}>
      <h2 id={id} className="font-sans text-overline text-content-secondary uppercase">
        {title}
      </h2>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}
