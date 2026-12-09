import { Operacion } from '../../domain/entities/operacion';
import { Estado } from '../../domain/enums/estado';
import { OperacionDto } from '../dto/operacion.dto';

export function mapOperacion(response: unknown): Operacion {
  if (!isOperacionDto(response)) {
    throw new Error('La operación recibida tiene un formato no válido.');
  }

  return {
    ...(response.idOperacion != null
      ? { id: response.idOperacion }
      : response.id != null
        ? { id: response.id }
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

export function isOperacionDto(value: unknown): value is OperacionDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    (item['idOperacion'] == null ||
      (typeof item['idOperacion'] === 'number' &&
        Number.isSafeInteger(item['idOperacion']) &&
        item['idOperacion'] > 0)) &&
    (item['id'] == null ||
      (typeof item['id'] === 'number' &&
        Number.isSafeInteger(item['id']) &&
        item['id'] > 0)) &&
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

function isOptionalDateTime(value: unknown): value is string | null | undefined {
  return value == null || (typeof value === 'string' && !Number.isNaN(Date.parse(value)));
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
      throw new Error(`Estado de operación no reconocido: ${value}`);
  }
}
