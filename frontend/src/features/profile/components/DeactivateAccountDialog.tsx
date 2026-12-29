'use client';

import { FormField } from '@/components/ui/molecules/FormField';
import { FormDialog } from '@/components/ui/organisms/FormDialog';
import { deactivateAccount } from '@/features/auth/api';

type DeactivateAccountDialogProps = {
  open: boolean;
  onClose: () => void;
};

/* ══ DEACTIVATEACCOUNTDIALOG · Configuración › Desactivar cuenta · POST /account/deactivate (RF-GESCU) ══ */
/* Confirma con la contraseña (GESCU-045). 204: la cuenta queda inactiva, se cierran todas sus sesiones
   (GESCU-046) y se conserva la información (GESCU-047). Se reactiva pidiendo el enlace en /reactiva-tu-cuenta */

export function DeactivateAccountDialog({ open, onClose }: DeactivateAccountDialogProps) {
  async function deactivate(form: FormData) {
    await deactivateAccount(String(form.get('password')));
    // replace: descarta la app en memoria y «atrás» no vuelve a una pantalla privada
    window.location.replace('/ingresar');
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      tone="danger"
      title="¿Desactivar tu cuenta?"
      description="Cerraremos tu sesión en todos los dispositivos. Tu información se conserva: cuando quieras volver, pide un enlace de reactivación al iniciar sesión."
      submitLabel="Desactivar cuenta"
      onSubmit={deactivate}
    >
      {(errors) => (
        <FormField
          label="Contraseña actual"
          name="password"
          type="password"
          // new-password: el navegador no pone la contraseña guardada. Hay que escribirla (con «off» la pone igual)
          autoComplete="new-password"
          placeholder="Escribe tu contraseña actual"
          required
          helper="La pedimos para confirmar que eres tú."
          error={errors.password}
        />
      )}
    </FormDialog>
  );
}
