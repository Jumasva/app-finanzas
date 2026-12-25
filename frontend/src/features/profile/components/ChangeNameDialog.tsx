'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/atoms/Button';
import { FormField } from '@/components/ui/molecules/FormField';
import { Dialog } from '@/components/ui/organisms/Dialog';
import { useToast } from '@/components/ui/organisms/ToastProvider';
import { AuthAlert } from '@/features/auth/components/AuthAlert';
import { useUpdateSession } from '@/features/auth/session';
import { updateProfile } from '@/features/profile/api';
import { useApiForm } from '@/hooks/useApiForm';

type ChangeNameDialogProps = {
  open: boolean;
  onClose: () => void;
  current: string;
};

/* ══ CHANGENAMEDIALOG · Configuración › lápiz junto al nombre · PATCH /profile (RF-COACP) ══ */

export function ChangeNameDialog({ open, onClose, current }: ChangeNameDialogProps) {
  const formId = useId();
  const toast = useToast();
  const updateSession = useUpdateSession();
  const { loading, fieldErrors, alert, wait, run, reset } = useApiForm();
  const [name, setName] = useState(current);

  function close() {
    onClose();
    reset();
    setName(current);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim() === current) return close();

    await run(async () => {
      const { data } = await updateProfile({ name: name.trim() });
      updateSession(data);
      setName(data.name);
      onClose();
      toast({ message: 'Guardamos tu nombre.', tone: 'success' });
    });
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      busy={loading}
      title="Cambiar nombre"
      description="Así aparece tu nombre en la app."
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} loading={loading} disabled={wait.running}>
            Guardar nombre
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <AuthAlert alert={alert} wait={wait.seconds} />
        <FormField
          label="Nombre"
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
        />
      </form>
    </Dialog>
  );
}
