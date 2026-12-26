// Formatos de la app (es-CO)

// Segundos de espera para una cuenta regresiva: 59 → "0:59", 125 → "2:05"
export function formatWait(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

// Iniciales para el Avatar: primera letra del primer y del segundo nombre. "Laura Gómez" → "LG", "Ana" → "A"
export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase('es-CO'))
    .join('');
}
