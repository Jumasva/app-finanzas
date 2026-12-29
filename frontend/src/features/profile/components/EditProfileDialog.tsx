'use client';

import { UserIcon } from '@/components/ui/atoms/icons';
import { FormField } from '@/components/ui/molecules/FormField';
import { FormDialog } from '@/components/ui/organisms/FormDialog';
import type { User } from '@/features/auth/api';
import { useUpdateSession } from '@/features/auth/session';
import { updateProfile } from '@/features/profile/api';

type EditProfileDialogProps = {
  open: boolean;
  onClose: () => void;
  user: User;
};

/* ══ EDITPROFILEDIALOG · Configuración › lápiz junto al nombre · PATCH /profile (RF-COACP) ══ */

export function EditProfileDialog({ open, onClose, user }: EditProfileDialogProps) {
  const updateSession = useUpdateSession();

  async function save(form: FormData) {
    const { data } = await updateProfile({
      name: String(form.get('name')),
      username: String(form.get('username')),
    });
    updateSession(data);
    return 'Guardamos tus datos.';
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Editar perfil"
      description="Así apareces en la app."
      submitLabel="Guardar cambios"
      onSubmit={save}
    >
      {(errors) => (
        <>
          <FormField
            label="Nombre completo"
            name="name"
            autoComplete="name"
            icon={UserIcon}
            maxLength={100}
            placeholder="Ej. Laura Gómez"
            required
            defaultValue={user.name}
            error={errors.name}
          />
          <FormField
            label="Nombre de usuario"
            name="username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            icon={UserIcon}
            maxLength={30}
            placeholder="Ej. laura.gomez"
            required
            defaultValue={user.username}
            helper="De 3 a 30 caracteres: letras sin tildes, números, punto y guion bajo."
            error={errors.username}
          />
        </>
      )}
    </FormDialog>
  );
}
