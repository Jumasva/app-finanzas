'use client';

import { FormField } from '@/components/ui/molecules/FormField';
import { FormDialog } from '@/components/ui/organisms/FormDialog';
import { useUpdateSession } from '@/features/auth/session';
import { updateProfile } from '@/features/profile/api';

type ChangeEmailDialogProps = {
  open: boolean;
  onClose: () => void;
  current: string;
};

/* ══ CHANGEEMAILDIALOG · Configuración › Correo electrónico · PATCH /profile (RF-COACP) ══ */
/* Se confirma con la contraseña actual. El correo cambia al guardar y hay que verificarlo de nuevo (RF-VECOR-064).
   Funciona también sin verificar, para corregir un correo mal escrito */

export function ChangeEmailDialog({ open, onClose, current }: ChangeEmailDialogProps) {
  const updateSession = useUpdateSession();

  async function save(form: FormData) {
    const { data } = await updateProfile({
      email: String(form.get('email')),
      current_password: String(form.get('current_password')),
    });
    updateSession(data);
    return data.email === current
      ? 'Ese ya es tu correo: no cambiamos nada.'
      : `Te enviamos un enlace a ${data.email} para verificarlo.`;
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Cambiar correo electrónico"
      description="Te enviaremos un enlace al correo nuevo para verificarlo. Hasta que lo abras no podrás cambiar tu contraseña ni tu moneda, ni desactivar la cuenta."
      submitLabel="Cambiar correo"
      onSubmit={save}
    >
      {(errors) => (
        <>
          <FormField
            label="Correo electrónico nuevo"
            name="email"
            type="email"
            autoComplete="off"
            maxLength={255}
            placeholder="nombre@correo.com"
            required
            helper={`Tu correo actual es ${current}.`}
            error={errors.email}
          />
          <FormField
            label="Contraseña actual"
            name="current_password"
            type="password"
            // new-password: el navegador no pone la contraseña guardada. Hay que escribirla (con «off» la pone igual)
            autoComplete="new-password"
            placeholder="Escribe tu contraseña actual"
            required
            helper="La pedimos para confirmar que eres tú."
            error={errors.current_password}
          />
        </>
      )}
    </FormDialog>
  );
}
