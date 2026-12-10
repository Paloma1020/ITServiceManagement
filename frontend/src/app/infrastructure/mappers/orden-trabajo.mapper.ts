import { Dispositivo } from '../../domain/entities/dispositivo';
import { OrdenTrabajo } from '../../domain/entities/ordenTrabajo';
import { Estado } from '../../domain/enums/estado';
import { DispositivoDto } from '../dto/dispositivo.dto';
import { OrdenTrabajoDto } from '../dto/orden-trabajo.dto';
import { isOperacionDto, mapOperacion } from './operacion.mapper';

export function mapOrdenesTrabajo(response: unknown): OrdenTrabajo[] {
  if (!Array.isArray(response)) {
    throw new Error('La respuesta del listado de órdenes de trabajo debe ser una lista.');
  }

  return response.map((item: unknown, index: number) => {
    if (!isOrdenTrabajoDto(item)) {
      throw new Error(`La orden de trabajo en la posición ${index + 1} tiene un formato no válido.`);
    }

    if (!isLocalDate(item.fechaEntrega)) {
      throw new Error(`La fecha de entrega de la orden ${item.numeroOrden} no es válida.`);
    }

    return {
      ...(item.idOrdenTrabajo != null
        ? { id: item.idOrdenTrabajo }
        : item.id != null
          ? { id: item.id }
          : {}),
      numeroOrden: item.numeroOrden,
      descripcion: item.descripcion,
      fechaEntrega: item.fechaEntrega,
      ...(item.dateCreation != null ? { dateCreation: item.dateCreation } : {}),
      ...(item.dateUpdate != null ? { dateUpdate: item.dateUpdate } : {}),
      estado: mapEstado(item.estado),
      numeroCliente: item.numeroCliente,
      nombreCliente: item.nombreCliente,
      ...(item.empleadoId != null
        ? { idEmpleado: item.empleadoId }
        : item.idEmpleado != null
          ? { idEmpleado: item.idEmpleado }
          : {}),
      numeroEmpleado: item.numeroEmpleado,
      nombreEmpleado: item.nombreEmpleado,
      dispositivo: mapDispositivo(item.dispositivo),
      operaciones: item.operaciones.map(mapOperacion),
    };
  });
}

export function mapOrdenTrabajo(response: unknown): OrdenTrabajo {
  const order = mapOrdenesTrabajo([response])[0];
  if (!order) {
    throw new Error('La respuesta de la orden de trabajo está vacía.');
  }
  return order;
}

function isOrdenTrabajoDto(value: unknown): value is OrdenTrabajoDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    (item['idOrdenTrabajo'] == null ||
    (typeof item['idOrdenTrabajo'] === 'number' &&
      Number.isSafeInteger(item['idOrdenTrabajo']) &&
      item['idOrdenTrabajo'] > 0)) &&
    (item['id'] == null ||
    (typeof item['id'] === 'number' &&
      Number.isSafeInteger(item['id']) &&
      item['id'] > 0)) &&
    typeof item['numeroOrden'] === 'string' &&
    typeof item['descripcion'] === 'string' &&
    typeof item['fechaEntrega'] === 'string' &&
    isOptionalDateTime(item['dateCreation']) &&
    isOptionalDateTime(item['dateUpdate']) &&
    typeof item['estado'] === 'string' &&
    (item['clienteId'] == null ||
      (typeof item['clienteId'] === 'number' &&
        Number.isSafeInteger(item['clienteId']) &&
        item['clienteId'] > 0)) &&
    typeof item['numeroCliente'] === 'string' &&
    typeof item['nombreCliente'] === 'string' &&
    (item['empleadoId'] == null ||
      (typeof item['empleadoId'] === 'number' &&
        Number.isSafeInteger(item['empleadoId']) &&
        item['empleadoId'] > 0)) &&
    (item['idEmpleado'] == null ||
      (typeof item['idEmpleado'] === 'number' &&
        Number.isSafeInteger(item['idEmpleado']) &&
        item['idEmpleado'] > 0)) &&
    typeof item['numeroEmpleado'] === 'string' &&
    typeof item['nombreEmpleado'] === 'string' &&
    isDispositivoDto(item['dispositivo']) &&
    Array.isArray(item['operaciones']) &&
    item['operaciones'].every(isOperacionDto)
  );
}

function isDispositivoDto(value: unknown): value is DispositivoDto {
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
    isOptionalString(item['marca']) &&
    isOptionalString(item['modelo']) &&
    isOptionalString(item['numSerie']) &&
    isOptionalString(item['descripcion']) &&
    (item['estado'] == null || typeof item['estado'] === 'string')
  );
}

function mapDispositivo(dto: DispositivoDto): Dispositivo {
  if (!isLocalDate(dto.fechaRegistro)) {
    throw new Error(`La fecha de registro del dispositivo ${dto.numeroDispositivo} no es válida.`);
  }

  return {
    ...(dto.idDispositivo != null
      ? { id: dto.idDispositivo }
      : dto.id != null
        ? { id: dto.id }
        : {}),
    numeroDispositivo: dto.numeroDispositivo,
    tipo: dto.tipo,
    fechaRegistro: dto.fechaRegistro,
    ...(dto.marca != null ? { marca: dto.marca } : {}),
    ...(dto.modelo != null ? { modelo: dto.modelo } : {}),
    ...(dto.numSerie != null ? { numSerie: dto.numSerie } : {}),
    ...(dto.descripcion != null ? { descripcion: dto.descripcion } : {}),
    estado: mapEstado(dto.estado ?? Estado.PENDIENTE),
  };
}

function mapEstado(value: string): Estado {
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
      throw new Error(`Estado no reconocido: ${value}`);
  }
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value == null || typeof value === 'string';
}

function isOptionalDateTime(value: unknown): value is string | null | undefined {
  return value == null || (typeof value === 'string' && !Number.isNaN(Date.parse(value)));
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
