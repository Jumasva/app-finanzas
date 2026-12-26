import type { Currency } from '@/features/profile/api';

/* ══ CURRENCYFLAG · bandera redonda de 20 px de cada moneda ══ */
/* En SVG y no con emojis: Windows no dibuja los emojis de banderas (muestra «CO», «US»).
   Simplificadas para que se entiendan a este tamaño. Los colores son los oficiales, no los tokens de la app */

const flags: Record<Currency['code'], React.ReactNode> = {
  // Colombia: amarillo la mitad, azul y rojo un cuarto cada uno
  COP: (
    <>
      <path fill="#FCD116" d="M0 0h20v10H0z" />
      <path fill="#003893" d="M0 10h20v5H0z" />
      <path fill="#CE1126" d="M0 15h20v5H0z" />
    </>
  ),
  // Estados Unidos: franjas rojas y blancas, y el cuadro azul con estrellas
  USD: (
    <>
      <path fill="#FFFFFF" d="M0 0h20v20H0z" />
      <path stroke="#B22234" strokeWidth="2.86" d="M0 1.43h20M0 7.14h20M0 12.86h20M0 18.57h20" />
      <path fill="#3C3B6E" d="M0 0h10v11.43H0z" />
      <path
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeLinecap="round"
        d="M5 3h0M8 3h0M3 5.7h0M6.5 5.7h0M2.5 8.6h0M5 8.6h0M8 8.6h0"
      />
    </>
  ),
  // Unión Europea: 12 estrellas en círculo
  EUR: (
    <>
      <path fill="#003399" d="M0 0h20v20H0z" />
      <path
        stroke="#FFCC00"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M10 4h0M13 4.8h0M15.2 7h0M16 10h0M15.2 13h0M13 15.2h0M10 16h0M7 15.2h0M4.8 13h0M4 10h0M4.8 7h0M7 4.8h0"
      />
    </>
  ),
};

// Decorativa: el código de la moneda va siempre al lado
export function CurrencyFlag({ code }: { code: Currency['code'] }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-5 shrink-0 rounded-full">
      {flags[code]}
    </svg>
  );
}
