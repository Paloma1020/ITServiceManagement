import { Operacion } from '../../domain/entities/operacion';
import { OperacionDetalle } from '../../domain/entities/operacion-detalle';
import { Estado } from '../../domain/enums/estado';
import { EstadoOperacion } from '../../domain/enums/estadoOperacion';
import { OperacionDto } from '../dto/operacion.dto';
import { DetalleOperacionDto } from '../dto/operacion-detalle.dto';

export function mapOperacion(response: unknown): Operacion {
  if (!isOperacionDto(response)) {
    throw new Error('La operación recibida tiene un formato no válido.');
  }

  return {
    ...(response.idOperacion != null
      ? { id: response.idOperacion }
      : response.idOperacion != null
        ? { id: response.idOperacion }
        : {}),
    numeroOperacion: response.numeroOperacion,
    descripcion: response.descripcion,
    ...(response.dateCreation != null ? { dateCreation: response.dateCreation } : {}),
    ...(response.dateUpdate != null ? { dateUpdate: response.dateUpdate } : {}),
    empleadoId: response.empleadoId,
    numeroEmpleado: response.numeroEmpleado,
    nombreEmpleado: response.nombreEmpleado,
    estado: mapEstado(response.estado),
    ordenTrabajoId: response.ordenTrabajoId,
    numeroOrden: response.numeroOrden,
  };
}

export function mapDetalleOperacion(response: unknown): OperacionDetalle {
  if (!isDetalleOperacionDto(response)) {
    throw new Error('La operación recibida tiene un formato no válido.');
  }

  return {
    idOperacion: response.idOperacion,
    numeroOperacion: response.numeroOperacion,
    descripcion: response.descripcion,
    estado: mapEstado(response.estado),
    dateCreation: response.dateCreation,
    dateUpdate: response.dateUpdate,

    // Empleado
    empleadoId: response.empleadoId,
    numeroEmpleado: response.numeroEmpleado,
    nombreEmpleado: response.nombreEmpleado,

    // Orden de trabajo
    ordenTrabajoId: response.ordenTrabajoId,
    numeroOrden: response.numeroOrden,

    // Dispositivo
    idDispositivo: response.idDispositivo,
    numeroDispositivo: response.numeroDispositivo,
    descriDispo: response.descriDispo,
    marca: response.marca,
    modelo: response.modelo,
    numSerie: response.numSerie,
    tipo: response.tipo,
  };
}

export function isOperacionDto(value: unknown): value is OperacionDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    (item['idOperacion'] == null ||
      (typeof item['idOperacion'] === 'number' &&
        Number.isSafeInteger(item['idOperacion']) &&
        item['idOperacion'] > 0)) &&
    (item['id'] == null ||
      (typeof item['id'] === 'number' && Number.isSafeInteger(item['id']) && item['id'] > 0)) &&
    typeof item['numeroOperacion'] === 'string' &&
    typeof item['descripcion'] === 'string' &&
    isOptionalDateTime(item['dateCreation']) &&
    isOptionalDateTime(item['dateUpdate']) &&
    typeof item['empleadoId'] === 'number' &&
    Number.isSafeInteger(item['empleadoId']) &&
    item['empleadoId'] > 0 &&
    typeof item['numeroEmpleado'] === 'string' &&
    typeof item['nombreEmpleado'] === 'string' &&
    typeof item['estado'] === 'string' &&
    typeof item['ordenTrabajoId'] === 'number' &&
    Number.isSafeInteger(item['ordenTrabajoId']) &&
    item['ordenTrabajoId'] > 0 &&
    typeof item['numeroOrden'] === 'string'
  );
}

export function isDetalleOperacionDto(value: unknown): value is DetalleOperacionDto {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    // Operación
    typeof item['idOperacion'] === 'number' &&
    Number.isSafeInteger(item['idOperacion']) &&
    item['idOperacion'] > 0 &&
    typeof item['numeroOperacion'] === 'string' &&
    typeof item['descripcion'] === 'string' &&
    typeof item['estado'] === 'string' &&
    isOptionalDateTime(item['dateCreation']) &&
    isOptionalDateTime(item['dateUpdate']) &&
    // Empleado
    typeof item['empleadoId'] === 'number' &&
    Number.isSafeInteger(item['empleadoId']) &&
    item['empleadoId'] > 0 &&
    typeof item['numeroEmpleado'] === 'string' &&
    typeof item['nombreEmpleado'] === 'string' &&
    // Orden de trabajo
    typeof item['ordenTrabajoId'] === 'number' &&
    Number.isSafeInteger(item['ordenTrabajoId']) &&
    item['ordenTrabajoId'] > 0 &&
    typeof item['numeroOrden'] === 'string' &&
    // Dispositivo
    typeof item['idDispositivo'] === 'number' &&
    Number.isSafeInteger(item['idDispositivo']) &&
    item['idDispositivo'] > 0 &&
    typeof item['numeroDispositivo'] === 'string' &&
    typeof item['tipo'] === 'string' &&
    typeof item['marca'] === 'string' &&
    typeof item['modelo'] === 'string' &&
    typeof item['numSerie'] === 'string' &&
    typeof item['descriDispo'] === 'string'
  );
}

function isOptionalDateTime(value: unknown): value is string | null | undefined {
  return value == null || (typeof value === 'string' && !Number.isNaN(Date.parse(value)));
}

function mapEstado(value: string): EstadoOperacion {
  switch (value) {
    case Estado.PENDIENTE:
      return EstadoOperacion.PENDIENTE;
    case EstadoOperacion.EN_PROCESO:
      return EstadoOperacion.EN_PROCESO;
    case EstadoOperacion.FINALIZADO:
    case 'FINALIZADA':
      return EstadoOperacion.FINALIZADO;
    case EstadoOperacion.CANCELADO:
    case 'CANCELADA':
      return EstadoOperacion.CANCELADO;
    default:
      throw new Error(`Estado de operación no reconocido: ${value}`);
  }
}
