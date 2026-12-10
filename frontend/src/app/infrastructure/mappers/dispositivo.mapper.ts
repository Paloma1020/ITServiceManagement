import { DispositivoDetalle } from '../../domain/entities/dispositivo-detalle';
import { Estado } from '../../domain/enums/estado';
import { DispositivoDetalleDto } from '../dto/dispositivo-detalle.dto';

export function mapDispositivosDetalle(response: unknown): DispositivoDetalle[] {
  if (!Array.isArray(response)) {
    throw new Error('La respuesta de dispositivos debe ser una lista.');
  }

  return response.map((item: unknown, index: number) => {
    if (!isDispositivoDetalleDto(item)) {
      throw new Error(`El dispositivo en la posición ${index + 1} tiene un formato no válido.`);
    }

    if (!isLocalDate(item.fechaRegistro)) {
      throw new Error(
        `La fecha de registro del dispositivo ${item.numeroDispositivo} no es válida.`,
      );
    }

    return {
      ...(item.idDispositivo != null
        ? { id: item.idDispositivo }
        : item.id != null
          ? { id: item.id }
          : {}),
      numeroDispositivo: item.numeroDispositivo,
      tipo: item.tipo,
      fechaRegistro: item.fechaRegistro,
      ...(item.idCliente != null ? { idCliente: item.idCliente } : {}),
      ...(item.nombreCliente != null ? { nombreCliente: item.nombreCliente } : {}),
      ...(item.marca != null ? { marca: item.marca } : {}),
      ...(item.modelo != null ? { modelo: item.modelo } : {}),
      ...(item.numSerie != null ? { numSerie: item.numSerie } : {}),
      ...(item.descripcion != null ? { descripcion: item.descripcion } : {}),
      estado: mapEstado(item.estado),
    };
  });
}

function isDispositivoDetalleDto(value: unknown): value is DispositivoDetalleDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    (item['idDispositivo'] == null ||
      (typeof item['idDispositivo'] === 'number' &&
        Number.isSafeInteger(item['idDispositivo']) &&
        item['idDispositivo'] > 0)) &&
    (item['id'] == null ||
      (typeof item['id'] === 'number' &&
        Number.isSafeInteger(item['id']) &&
        item['id'] > 0)) &&
    typeof item['numeroDispositivo'] === 'string' &&
    typeof item['tipo'] === 'string' &&
    typeof item['fechaRegistro'] === 'string' &&
    (item['idCliente'] == null ||
      (typeof item['idCliente'] === 'number' &&
        Number.isSafeInteger(item['idCliente']) &&
        item['idCliente'] > 0)) &&
    (item['nombreCliente'] == null || typeof item['nombreCliente'] === 'string') &&
    isOptionalString(item['marca']) &&
    isOptionalString(item['modelo']) &&
    isOptionalString(item['numSerie']) &&
    isOptionalString(item['descripcion']) &&
    (item['estado'] == null || typeof item['estado'] === 'string')
  );
}

function mapEstado(value: unknown): Estado {
  if (value == null) return Estado.PENDIENTE;
  switch (value) {
    case Estado.PENDIENTE:
      return Estado.PENDIENTE;
    case Estado.EN_PROCESO:
      return Estado.EN_PROCESO;
    case Estado.FINALIZADO:
    case 'FINALIZADA':
      return Estado.FINALIZADO;
    case Estado.REPARADO:
      return Estado.REPARADO;
    case Estado.ENTREGADO:
      return Estado.ENTREGADO;
    case Estado.CANCELADO:
    case 'CANCELADA':
      return Estado.CANCELADO;
    default:
      throw new Error(`Estado de dispositivo no reconocido: ${value}`);
  }
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value == null || typeof value === 'string';
}

function isLocalDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}
