import { Notificacion } from '../../domain/entities/notificacion';

export function mapNotificaciones(response: unknown): Notificacion[] {
  if (!Array.isArray(response)) {
    throw new Error('La respuesta del listado de notificaciones debe ser una lista.');
  }

  return response.map((item: unknown, index: number) => mapNotificacion(item, index));
}

function mapNotificacion(value: unknown, index: number): Notificacion {
  const label = `La notificación en la posición ${index + 1}`;
  if (typeof value !== 'object' || value === null) {
    throw new Error(`${label} tiene un formato no válido.`);
  }
  const item = value as Record<string, unknown>;
  const id = toPositiveId(item['id']);
  if (id === null) {
    throw new Error(`${label} no tiene un ID válido.`);
  }

  const numeroNotificacion = item['numeroNotificacion'];
  const mensaje = item['mensaje'];
  if (typeof numeroNotificacion !== 'string' || typeof mensaje !== 'string') {
    throw new Error(`${label} tiene un número o mensaje no válido.`);
  }

  const fecha = normalizeLocalDateTime(item['fecha']);
  if (fecha === null) {
    throw new Error(`${label} tiene una fecha no válida.`);
  }

  return {
    id,
    numeroNotificacion,
    mensaje,
    fecha,
    clienteId: toPositiveId(item['clienteId']),
    ordenTrabajoId: toPositiveId(item['ordenTrabajoId']),
  };
}

function toPositiveId(value: unknown): number | null {
  const id =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && /^\d+$/.test(value)
        ? Number(value)
        : NaN;
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function normalizeLocalDateTime(value: unknown): string | null {
  if (Array.isArray(value)) {
    if (
      value.length < 5 ||
      value.length > 7 ||
      !isIntegerArray(value)
    ) {
      return null;
    }

    const [year, month, day, hour, minute, seconds = 0, nanos = 0] = value;
    if (
      !isValidDateTime(year, month, day, hour, minute, seconds) ||
      nanos < 0 ||
      nanos > 999_999_999
    ) {
      return null;
    }

    const fraction = nanos ? `.${String(nanos).padStart(9, '0').replace(/0+$/, '')}` : '';
    return formatLocalDateTime(year, month, day, hour, minute, seconds, fraction);
  }

  if (typeof value !== 'string') return null;
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:\d{2})?$/.exec(
      value,
    );
  if (!match) return null;

  const [, yearText, monthText, dayText, hourText, minuteText, secondText, fraction, zone = ''] =
    match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const seconds = Number(secondText ?? '0');
  if (!isValidDateTime(year, month, day, hour, minute, seconds)) return null;

  const formatted = formatLocalDateTime(
    year,
    month,
    day,
    hour,
    minute,
    seconds,
    fraction ? `.${fraction}` : '',
  );
  return `${formatted}${zone}`;
}

function isValidDateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  seconds: number,
): boolean {
  const daysInMonth = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];

  return (
    year >= 0 &&
    year <= 9999 &&
    month >= 1 &&
    month <= 12 &&
    daysInMonth !== undefined &&
    day >= 1 &&
    day <= daysInMonth &&
    hour >= 0 &&
    hour <= 23 &&
    minute >= 0 &&
    minute <= 59 &&
    seconds >= 0 &&
    seconds <= 59
  );
}

function isIntegerArray(value: unknown[]): value is number[] {
  return value.every((part) => typeof part === 'number' && Number.isInteger(part));
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function formatLocalDateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  seconds: number,
  fraction: string,
): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(seconds).padStart(2, '0')}${fraction}`;
}
