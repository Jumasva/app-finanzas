'use client';

import { useEffect, useState } from 'react';
import { WalletIcon } from '@/components/ui/atoms/icons';
import { Select } from '@/components/ui/molecules/Select';
import { SettingRow } from '@/components/ui/molecules/SettingRow';
import { useToast } from '@/components/ui/organisms/ToastProvider';
import type { User } from '@/features/auth/api';
import { useUpdateSession } from '@/features/auth/session';
import { listCurrencies, updatePreferences, type Currency } from '@/features/profile/api';
import { CurrencyFlag } from '@/features/profile/components/CurrencyFlag';
import { ApiError } from '@/lib/api';

type CurrencyRowProps = {
  current: User['currency_code'];
  // Sin el correo verificado la API no deja ver ni cambiar las monedas
  verified: boolean;
  lockedMessage: string;
};

/* ══ CURRENCYROW · Configuración › Moneda principal · PATCH /profile/preferences (RF-COPRE) ══ */
/* Las opciones son las de GET /currencies (la lista vive en el backend) y se guarda al elegir una.
   Como no hay un paso de confirmar, la advertencia de COPRE-041 está siempre a la vista en la descripción */

export function CurrencyRow({ current, verified, lockedMessage }: CurrencyRowProps) {
  const toast = useToast();
  const updateSession = useUpdateSession();
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  // La que se está guardando: se muestra de una vez y, si falla, el select vuelve a la actual
  const [saving, setSaving] = useState<Currency['code'] | null>(null);

  useEffect(() => {
    if (!verified) return;
    listCurrencies()
      .then(({ data }) => setCurrencies(data))
      .catch(() => setCurrencies([]));
  }, [verified]);

  const ready = verified && currencies.length > 0;
  const codes = ready ? currencies.map(({ code }) => code) : [current];
  const options = codes.map((code) => ({ value: code, label: code, leading: <CurrencyFlag code={code} /> }));

  async function change(value: string) {
    const currency = currencies.find(({ code }) => code === value);
    if (!currency || currency.code === current || saving) return;

    setSaving(currency.code);
    try {
      const { data } = await updatePreferences(currency.code);
      updateSession(data);
      toast({ message: `Tu moneda principal ahora es ${currency.name}.`, tone: 'success' });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      toast({ message: error.message, tone: 'danger' });
    } finally {
      setSaving(null);
    }
  }

  return (
    <SettingRow
      icon={WalletIcon}
      title="Moneda principal"
      description={verified ? 'Solo cambia el símbolo: tus montos no se convierten' : lockedMessage}
      control={
        <Select
          aria-label="Moneda principal"
          size="md"
          className="w-30"
          options={options}
          value={saving ?? current}
          onChange={change}
          disabled={!ready}
        />
      }
    />
  );
}
