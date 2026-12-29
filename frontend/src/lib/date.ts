// Fechas de la app. El contrato las envía como texto YYYY-MM-DD y «hoy» es la fecha de America/Bogota,
// nunca la del navegador ni la UTC (RN-GEN-001). Las cuentas se hacen en UTC para que no se corra un día

const TIME_ZONE = 'America/Bogota';

// Partes de una fecha YYYY-MM-DD sin pasar por Date
function parseIsoDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return { year, month, day };
}

// Date en UTC de un día (month de 1 a 12; un day fuera del mes pasa al mes vecino)
function utcDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day));
}

// La fecha en Bogotá de una marca de tiempo UTC del contrato: '2026-11-21T03:10:00Z' → '2026-11-20'
export function toBogotaDate(timestamp: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(timestamp));
}

/* ── Textos ── */

const dayFormat = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

// '2026-10-23' → '23 oct 2026' (sin el punto ni el «de» que agrega es-CO)
export function formatDate(value: string) {
  const { year, month, day } = parseIsoDate(value);
  return dayFormat
    .format(utcDate(year, month, day))
    .replaceAll('.', '')
    .replaceAll(' de ', ' ');
}
