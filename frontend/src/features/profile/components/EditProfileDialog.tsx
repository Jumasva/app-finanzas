'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/atoms/Button';
import { FormField } from '@/components/ui/molecules/FormField';
import { Dialog } from '@/components/ui/organisms/Dialog';
import { useToast } from '@/components/ui/organisms/ToastProvider';
import type { User } from '@/features/auth/api';
import { AuthAlert } from '@/features/auth/components/AuthAlert';
import { useUpdateSession } from '@/features/auth/session';
import { updateProfile } from '@/features/profile/api';
import { useApiForm } from '@/hooks/useApiForm';

type EditProfileDialogProps = {
  open: boolean;
  onClose: () => void;
  user: User;
};

/* ══ EDITPROFILEDIALOG · Configuración › lápiz junto al nombre · PATCH /profile (RF-COACP) ══ */
/* Nombre y nombre de usuario. Solo se envía lo que cambió */

export function EditProfileDialog({ open, onClose, user }: EditProfileDialogProps) {
  const formId = useId();
  const toast = useToast();
  const updateSession = useUpdateSession();
  const { loading, fieldErrors, alert, wait, run, reset } = useApiForm();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);

  function close() {
    onClose();
    reset();
    setName(user.name);
    setUsername(user.username);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Se comparan como los guarda la API: sin espacios a los lados y el usuario en minúsculas
    const changes: { name?: string; username?: string } = {};
    if (name.trim() !== user.name) changes.name = name.trim();
    if (username.trim().toLowerCase() !== user.username) changes.username = username.trim();
    if (Object.keys(changes).length === 0) return close();

    await run(async () => {
      const { data } = await updateProfile(changes);
      updateSession(data);
      setName(data.name);
      setUsername(data.username);
      onClose();
      toast({ message: 'Guardamos tus datos.', tone: 'success' });
    });
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      busy={loading}
      title="Editar perfil"
      description="Así apareces en la app."
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} loading={loading} disabled={wait.running}>
            Guardar cambios
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <AuthAlert alert={alert} wait={wait.seconds} />
        <FormField
          label="Nombre completo"
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
        />
        <FormField
          label="Nombre de usuario"
          name="username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
          required
          helper="De 3 a 30 caracteres: letras sin tildes, números, punto y guion bajo."
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          error={fieldErrors.username}
        />
      </form>
    </Dialog>
  );
}
