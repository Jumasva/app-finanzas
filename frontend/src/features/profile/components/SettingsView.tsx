'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/atoms/Avatar';
import { Badge } from '@/components/ui/atoms/Badge';
import { Button } from '@/components/ui/atoms/Button';
import { BellIcon, LockIcon, LogOutIcon, MailIcon, MoonIcon, PencilIcon, XIcon } from '@/components/ui/atoms/icons';
import { Switch } from '@/components/ui/atoms/Switch';
import { DetailList } from '@/components/ui/molecules/DetailList';
import { SettingRow } from '@/components/ui/molecules/SettingRow';
import { SettingsGroup } from '@/components/ui/organisms/SettingsGroup';
import type { User } from '@/features/auth/api';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useSession } from '@/features/auth/session';
import { ChangeEmailDialog } from '@/features/profile/components/ChangeEmailDialog';
import { ChangePasswordDialog } from '@/features/profile/components/ChangePasswordDialog';
import { CurrencyRow } from '@/features/profile/components/CurrencyRow';
import { DeactivateAccountDialog } from '@/features/profile/components/DeactivateAccountDialog';
import { EditProfileDialog } from '@/features/profile/components/EditProfileDialog';
import { UnverifiedEmailAlert } from '@/features/profile/components/UnverifiedEmailAlert';
import { formatDate, toBogotaDate } from '@/lib/date';
import { initials } from '@/lib/format';

type OpenDialog = 'profile' | 'email' | 'password' | 'deactivate' | null;

const LOCKED = 'Verifica tu correo para usar esta opción';

/* ══ SETTINGSVIEW · /configuracion ══ */
/* Una sola tarjeta con el perfil, las preferencias y la seguridad. El título de la página lo pone la Topbar.
   La moneda se cambia en su fila; lo demás, en un diálogo, sin salir de aquí */

export function SettingsView() {
  const user = useSession();
  const { loggingOut, error: logoutError, logout } = useLogout();
  const [dialog, setDialog] = useState<OpenDialog>(null);

  const verified = Boolean(user?.email_verified_at);

  // Solo el primer instante, mientras /auth/me responde (la pantalla está oculta)
  if (!user) return null;

  const close = () => setDialog(null);

  return (
    <div className="px-4 py-6 md:px-8 md:py-10">
      {/* El marco es el degradado; el panel blanco deja ver la cabecera arriba y un borde alrededor */}
      <div className="mx-auto w-full max-w-[580px] rounded-[40px] bg-linear-to-r from-brand-secondary to-brand-primary px-1.5 pt-14 pb-1.5 sm:rounded-[60px] sm:px-2.5 sm:pt-19 sm:pb-2.5">
        <div className="flex flex-col gap-6 rounded-[34px] bg-background-page px-4 pb-6 sm:rounded-[50px] sm:px-10 sm:pb-8">
          <ProfileSummary user={user} onEdit={() => setDialog('profile')} />

          {!verified && <UnverifiedEmailAlert email={user.email} />}

          <SettingsGroup title="Preferencias">
            <SettingRow
              icon={BellIcon}
              title="Notificaciones"
              description="Próximamente"
              control={<Switch aria-label="Notificaciones" checked={false} readOnly disabled />}
            />
            <SettingRow
              icon={MoonIcon}
              title="Modo oscuro"
              description="Próximamente"
              control={<Switch aria-label="Modo oscuro" checked={false} readOnly disabled />}
            />
            <CurrencyRow current={user.currency_code} verified={verified} lockedMessage={LOCKED} />
          </SettingsGroup>

          <SettingsGroup title="Seguridad">
            <SettingRow
              icon={MailIcon}
              title="Cambiar correo electrónico"
              description="Cambia el correo electrónico asociado a la cuenta"
              control={
                <Button
                  className='w-26'
                  variant="primary"
                  size="sm"
                  aria-label="Cambiar correo electrónico"
                  onClick={() => setDialog('email')}
                >
                  Cambiar
                </Button>
              }
            />
            <SettingRow
              icon={LockIcon}
              title="Cambiar contraseña"
              description={verified ? 'Cambia tu contraseña usando la actual' : LOCKED}
              control={
                <Button
                  className='w-26'
                  variant="primary"
                  size="sm"
                  aria-label="Cambiar contraseña"
                  onClick={() => setDialog('password')}
                  disabled={!verified}
                >
                  Cambiar
                </Button>
              }
            />
            <SettingRow
              icon={LogOutIcon}
              title="Cerrar sesión"
              description={logoutError ?? 'Sal de la cuenta en este dispositivo'}
              control={
                <Button variant="primary" className='w-26' size="sm" onClick={logout} loading={loggingOut}>
                  Salir
                </Button>
              }
            />
            <SettingRow
              icon={XIcon}
              icon_danger
              title="Desactivar cuenta"
              description={verified ? 'Desactiva tu cuenta conservando la información' : LOCKED}
              control={
                <Button variant="destructive" className='w-26' size="sm" onClick={() => setDialog('deactivate')} disabled={!verified}>
                  Desactivar
                </Button>
              }
            />
          </SettingsGroup>
        </div>
      </div>

      <EditProfileDialog open={dialog === 'profile'} onClose={close} user={user} />
      <ChangeEmailDialog open={dialog === 'email'} onClose={close} current={user.email} />
      <ChangePasswordDialog open={dialog === 'password'} onClose={close} />
      <DeactivateAccountDialog open={dialog === 'deactivate'} onClose={close} />
    </div>
  );
}


/* ══ Quién es el usuario: avatar sobre la cabecera, nombre, estado y datos de la cuenta ══ */

function ProfileSummary({ user, onEdit }: { user: User; onEdit: () => void }) {
  return (
    <section aria-label="Tu perfil" className="flex flex-col">
      {/* Margen negativo: la mitad del avatar queda sobre el degradado */}
      <Avatar
        name={user.name}
        initials={initials(user.name)}
        size={112}
        aria-hidden="true"
        className="-mt-14 rounded-full ring-4 ring-background-page"
      />

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="flex min-w-0 items-center gap-1">
          <p className="min-w-0 font-heading text-h2 wrap-anywhere text-content-primary">{user.name}</p>
          <Button variant="tertiary" size="sm" iconLeft={PencilIcon} aria-label="Editar perfil" onClick={onEdit} />
        </div>
        <Badge tone={user.status === 'active' ? 'success' : 'neutral'} dot className="text-label-sm">
          {user.status === 'active' ? 'Activo' : 'Inactivo'}
        </Badge>
      </div>

      <p className="font-heading text-h4 font-normal wrap-anywhere text-content-secondary">@{user.username}</p>

      <DetailList
        className="mt-4"
        items={[
          { label: 'Correo electrónico', value: <span className="wrap-anywhere">{user.email}</span> },
          {
            label: 'Fecha de nacimiento',
            value: user.birth_date ? formatDate(user.birth_date) : 'No registrada',
          },
          { label: 'Miembro desde', value: formatDate(toBogotaDate(user.created_at)) },
        ]}
      />
    </section>
  );
}
