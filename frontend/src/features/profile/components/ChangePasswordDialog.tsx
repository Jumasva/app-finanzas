'use client';

import { useState } from 'react';
import { FormField } from '@/components/ui/molecules/FormField';
import { FormDialog } from '@/components/ui/organisms/FormDialog';
import { PasswordRules } from '@/features/auth/components/PasswordRules';
import { updatePassword } from '@/features/profile/api';

type ChangePasswordDialogProps = {
  open: boolean;
  onClose: () => void;
};

/* ══ CHANGEPASSWORDDIALOG · Configuración › Contraseña · PATCH /profile/password (RF-CACON) ══ */
/* Pide la actual (CACON-035) y la nueva con su confirmación. Al guardar se cierran las demás sesiones
   y se mantiene esta: el toast lo cuenta con el mensaje de la API */

export function ChangePasswordDialog({ open, onClose }: ChangePasswordDialogProps) {
  async function save(form: FormData) {
    const { message } = await updatePassword({
      current_password: String(form.get('current_password')),
      password: String(form.get('password')),
      password_confirmation: String(form.get('password_confirmation')),
    });
    return message;
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Cambiar contraseña"
      description="Cerraremos tu sesión en los demás dispositivos. Aquí seguirás conectado."
      submitLabel="Guardar contraseña"
      onSubmit={save}
    >
      {(errors) => (
        <>
          <FormField
            label="Contraseña actual"
            name="current_password"
            type="password"
            // new-password: el navegador no pone la contraseña guardada. Hay que escribirla (con «off» la pone igual)
            autoComplete="new-password"
            placeholder="Escribe tu contraseña actual"
            required
            error={errors.current_password}
          />
          <NewPasswordField error={errors.password} />
          <FormField
            label="Confirmar contraseña nueva"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            placeholder="Repite la contraseña"
            required
            error={errors.password_confirmation}
          />
        </>
      )}
    </FormDialog>
  );
}

// Guarda lo que se escribe para marcar las reglas al momento
function NewPasswordField({ error }: { error?: string }) {
  const [password, setPassword] = useState('');

  return (
    <div className="flex flex-col gap-2">
      <FormField
        label="Contraseña nueva"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo 10 caracteres"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={error}
      />
      <PasswordRules password={password} />
    </div>
  );
}
