import type { IconComponent } from '@/components/ui/atoms/icons';
import { cn } from '@/lib/cn';

type SettingRowProps = {
  icon: IconComponent;
  icon_danger?: boolean;
  title: string;
  description?: string;
  // Lo que va a la derecha: Switch, Select, Button «Cambiar»
  control?: React.ReactNode;
  className?: string;
};

/* ══ SETTINGROW · cada opción de la página de Configuración ══ */
/* Ícono verde de 20 sin fondo, título 14 SemiBold y descripción 12 */

export function SettingRow({ icon: Icon, icon_danger, title, description, control, className }: SettingRowProps) {
  return (
    <div className={cn('flex min-h-14 w-full items-center gap-3 px-2.5 py-2', className)}>
      <Icon size={20} className={icon_danger ? 'text-danger' : 'text-brand-primary'} />

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-label text-content-primary">{title}</span>
        {description && <span className="text-body-sm text-content-secondary">{description}</span>}
      </div>

      {control && <div className="flex shrink-0">{control}</div>}
    </div>
  );
}
