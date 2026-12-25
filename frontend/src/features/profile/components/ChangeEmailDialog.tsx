'use client';

import { useId, useState } from 'react';
import { Alert } from '@/components/ui/atoms/Alert';
import { Button } from '@/components/ui/atoms/Button';
import { FormField } from '@/components/ui/molecules/FormField';
import { Dialog } from '@/components/ui/organisms/Dialog';
import { useToast } from '@/components/ui/organisms/ToastProvider';
import { AuthAlert } from '@/features/auth/components/AuthAlert';
import { useUpdateSession } from '@/features/auth/session';
import { updateProfile } from '@/features/profile/api';
import { useApiForm } from '@/hooks/useApiForm';

type ChangeEmailDialogProps = {
  open: boolean;
  onClose: () => void;
  current: string;
};

/* ══ CHANGEEMAILDIALOG · Configuración › Correo electrónico · PATCH /profile (RF-COACP) ══ */
/* Cambiar el correo obliga a verificarlo de nuevo (RF-VECOR-064): se avisa antes de guardar.
   Funciona también sin verificar, para corregir un correo mal escrito */

export function ChangeEmailDialog({ open, onClose, current }: ChangeEmailDialogProps) {
  const formId = useId();
  const toast = useToast();
  const updateSession = useUpdateSession();
  const { loading, fieldErrors, alert, wait, run, reset } = useApiForm();
  const [email, setEmail] = useState('');

  // Sin espacios a los lados ni mayúsculas: así lo guarda la API
  const unchanged = email.trim().toLowerCase() === current;

  function close() {
    onClose();
    reset();
    setEmail('');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (unchanged) return;

    await run(async () => {
      const { data } = await updateProfile({ email: email.trim() });
      updateSession(data);
      close();
      toast({ message: `Te enviamos un enlace a ${data.email} para verificarlo.`, tone: 'success' });
    });
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      busy={loading}
      title="Cambiar correo electrónico"
      description={`Tu correo actual es ${current}.`}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} loading={loading} disabled={wait.running || !email.trim() || unchanged}>
            Cambiar correo
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <AuthAlert alert={alert} wait={wait.seconds} />
        <FormField
          label="Correo electrónico nuevo"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={255}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
          helper={email && unchanged ? 'Es el correo que ya tienes.' : undefined}
        />
        <Alert variant="warning">
          Te enviaremos un enlace al correo nuevo. Hasta que lo abras no podrás cambiar tu contraseña ni tu moneda, ni
          desactivar la cuenta.
        </Alert>
      </form>
    </Dialog>
  );
}
