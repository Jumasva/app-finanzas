'use client';

import { useId } from 'react';
import { Button } from '@/components/ui/atoms/Button';
import { Dialog, type DialogTone } from '@/components/ui/organisms/Dialog';
import { useToast } from '@/components/ui/organisms/ToastProvider';
import { AuthAlert } from '@/features/auth/components/AuthAlert';
import { useApiForm } from '@/hooks/useApiForm';

type FieldErrors = Record<string, string | undefined>;

type FormDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  tone?: DialogTone;
  // El verbo de la acción, nunca «Aceptar»: Guardar cambios, Desactivar cuenta
  submitLabel: string;
  // Llama a la API con los campos del formulario. El texto que devuelve se muestra en un toast y el modal se cierra;
  // si no devuelve nada, queda abierto (la acción lleva a otra página). Los errores de la API los maneja FormDialog
  onSubmit: (form: FormData) => Promise<string | void>;
  // Los campos. Reciben los errores de la API por nombre: error={errors.email}
  children: (errors: FieldErrors) => React.ReactNode;
};

/* ══ FORMDIALOG · modal con un formulario que se envía a la API ══ */
/* Pone lo que se repite en todos: el <form>, el aviso de error, Cancelar, el botón de enviar con su spinner
   y la espera del 429. Quien lo usa solo escribe los campos y qué se envía */

export function FormDialog({
  open,
  onClose,
  title,
  description,
  tone = 'brand',
  submitLabel,
  onSubmit,
  children,
}: FormDialogProps) {
  const formId = useId();
  const toast = useToast();
  const { loading, fieldErrors, alert, wait, run, reset } = useApiForm();

  function close() {
    onClose();
    reset();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    await run(async () => {
      const message = await onSubmit(form);
      if (!message) return;
      close();
      toast({ message, tone: 'success' });
    });
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      busy={loading}
      title={title}
      description={description}
      tone={tone}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form={formId}
            variant={tone === 'danger' ? 'destructive' : 'primary'}
            loading={loading}
            disabled={wait.running}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      {/* Solo existe mientras está abierto: al volver a abrirlo, los campos empiezan de nuevo */}
      {open && (
        <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <AuthAlert alert={alert} wait={wait.seconds} />
          {children(fieldErrors)}
        </form>
      )}
    </Dialog>
  );
}
