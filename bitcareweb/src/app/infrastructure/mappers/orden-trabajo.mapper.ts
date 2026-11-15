import { Dispositivo } from '../../domain/entities/dispositivo';
import { Operacion } from '../../domain/entities/operacion';
import { OrdenTrabajo } from '../../domain/entities/ordenTrabajo';
import { Estado } from '../../domain/enums/estado';
import { DispositivoDto } from '../dto/dispositivo.dto';
import { OperacionDto } from '../dto/operacion.dto';
import { OrdenTrabajoDto } from '../dto/orden-trabajo.dto';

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
      numeroOrden: item.numeroOrden,
      descripcion: item.descripcion,
      fechaEntrega: item.fechaEntrega,
      estado: mapEstado(item.estado),
      numeroCliente: item.numeroCliente,
      nombreCliente: item.nombreCliente,
      numeroEmpleado: item.numeroEmpleado,
      nombreEmpleado: item.nombreEmpleado,
      dispositivo: mapDispositivo(item.dispositivo),
      operaciones: item.operaciones.map(mapOperacion),
    };
  });
}

function isOrdenTrabajoDto(value: unknown): value is OrdenTrabajoDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item['numeroOrden'] === 'string' &&
    typeof item['descripcion'] === 'string' &&
    typeof item['fechaEntrega'] === 'string' &&
    typeof item['estado'] === 'string' &&
    typeof item['numeroCliente'] === 'string' &&
    typeof item['nombreCliente'] === 'string' &&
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
    typeof item['numeroDispositivo'] === 'string' &&
    typeof item['tipo'] === 'string' &&
    typeof item['fechaRegistro'] === 'string' &&
    isOptionalString(item['marca']) &&
    isOptionalString(item['modelo']) &&
    isOptionalString(item['numSerie']) &&
    isOptionalString(item['descripcion'])
  );
}

function isOperacionDto(value: unknown): value is OperacionDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item['numeroOperacion'] === 'string' &&
    typeof item['descripcion'] === 'string' &&
    typeof item['empleadoId'] === 'number' &&
    Number.isFinite(item['empleadoId']) &&
    typeof item['numeroEmpleado'] === 'string' &&
    typeof item['nombreEmpleado'] === 'string' &&
    typeof item['estado'] === 'string' &&
    typeof item['ordenTrabajoId'] === 'number' &&
    Number.isFinite(item['ordenTrabajoId']) &&
    typeof item['numeroOrden'] === 'string'
  );
}

function mapDispositivo(dto: DispositivoDto): Dispositivo {
  if (!isLocalDate(dto.fechaRegistro)) {
    throw new Error(`La fecha de registro del dispositivo ${dto.numeroDispositivo} no es válida.`);
  }

  return {
    numeroDispositivo: dto.numeroDispositivo,
    tipo: dto.tipo,
    fechaRegistro: dto.fechaRegistro,
    ...(dto.marca != null ? { marca: dto.marca } : {}),
    ...(dto.modelo != null ? { modelo: dto.modelo } : {}),
    ...(dto.numSerie != null ? { numSerie: dto.numSerie } : {}),
    ...(dto.descripcion != null ? { descripcion: dto.descripcion } : {}),
  };
}

function mapOperacion(dto: OperacionDto): Operacion {
  return {
    numeroOperacion: dto.numeroOperacion,
    descripcion: dto.descripcion,
    empleadoId: dto.empleadoId,
    numeroEmpleado: dto.numeroEmpleado,
    nombreEmpleado: dto.nombreEmpleado,
    estado: mapEstado(dto.estado),
    ordenTrabajoId: dto.ordenTrabajoId,
    numeroOrden: dto.numeroOrden,
  };
}

function mapEstado(value: string): Estado {
  switch (value) {
    case Estado.PENDIENTE:
      return Estado.PENDIENTE;
    case Estado.EN_PROCESO:
      return Estado.EN_PROCESO;
    case Estado.FINALIZADA:
      return Estado.FINALIZADA;
    case Estado.CANCELADA:
      return Estado.CANCELADA;
    default:
      throw new Error(`Estado no reconocido: ${value}`);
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
