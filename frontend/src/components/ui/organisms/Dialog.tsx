'use client';

import { useId } from 'react';
import { InfoIcon, XIcon } from '@/components/ui/atoms/icons';
import { useModal } from '@/components/ui/hooks/useModal';
import { modalBackdrop, modalPanel } from '@/components/ui/styles';
import { cn } from '@/lib/cn';

export type DialogTone = 'brand' | 'danger';

type DialogProps = {
  open: boolean;
  // Escape, la x, el clic en el fondo o Cancelar
  onClose: () => void;
  title: string;
  // Debajo del título, con el ícono de información
  description?: string;
  // brand: verde. danger: rojo, para acciones destructivas
  tone?: DialogTone;
  // Botones de abajo. Van alineados a la derecha
  footer?: React.ReactNode;
  // Mientras se guarda no se puede cerrar
  busy?: boolean;
  children?: React.ReactNode;
};

/* ══ CLASES · Figma › Modal Container ══ */
/* 560 px. Encabezado con degradado y texto blanco, cuerpo con scroll y pie separado por una línea.
   En móvil ocupa el ancho completo y sube desde abajo */

const headers: Record<DialogTone, string> = {
  brand: 'from-brand-secondary to-brand-primary',
  danger: 'from-red-800 to-danger',
};

/* ══ DIALOG · la ventana de todos los modales ══ */
/* Solo pone la apariencia y el cierre. Si el modal envía datos, se usa FormDialog, que está hecho con este.
   <dialog> modal (useModal): el navegador atrapa el foco y al cerrar lo devuelve al botón que lo abrió */

export function Dialog({
  open,
  onClose,
  title,
  description,
  tone = 'brand',
  footer,
  busy = false,
  children,
}: DialogProps) {
  const dialog = useModal(open);
  const titleId = useId();
  const descriptionId = useId();

  function requestClose() {
    if (!busy) onClose();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Escape: se cancela el cierre del navegador y decide el padre (busy lo impide)
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      // El clic en el fondo llega al propio <dialog>
      onClick={(event) => event.target === event.currentTarget && requestClose()}
      className={cn(
        'mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-xl p-0 open:flex',
        'sm:my-auto sm:max-h-[calc(100dvh-4rem)] sm:w-[560px] sm:max-w-[calc(100vw-2rem)] sm:rounded-xl',
        modalPanel,
        modalBackdrop,
        // Sin borde: el degradado llega hasta la orilla
        'border-0',
      )}
    >
      <header
        className={cn(
          'flex shrink-0 items-start justify-between gap-4 bg-linear-to-r px-5 py-5 text-content-inverse',
          headers[tone],
        )}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={titleId} className="text-h2">
            {title}
          </h2>
          {description && (
            <div className="flex gap-2.5">
              <InfoIcon size={16} className="mt-0.5" />
              <p id={descriptionId} className="text-body">
                {description}
              </p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Cerrar"
          className="-mt-1 -mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-md transition-colors hover:bg-white/15 focus-visible:outline-white disabled:cursor-not-allowed"
        >
          <XIcon size={20} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>

      {footer && (
        <footer className="mx-5 flex shrink-0 flex-wrap justify-end gap-3 border-t border-border-subtle py-5">
          {footer}
        </footer>
      )}
    </dialog>
  );
}
