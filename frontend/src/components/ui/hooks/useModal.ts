import { useEffect, useRef } from 'react';

// Abre y cierra un <dialog> como modal según `open`. showModal() atrapa el foco, deja inerte el resto
// de la página y Escape dispara cancel
export function useModal(open: boolean) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return dialog;
}
