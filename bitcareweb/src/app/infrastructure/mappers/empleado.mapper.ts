import { Empleado } from '../../domain/entities/empleado';
import { Operacion } from '../../domain/entities/operacion';
import { Estado } from '../../domain/enums/estado';
import { DetalleEmpleadoDto } from '../dto/empleado.dto';
import { OperacionDto } from '../dto/operacion.dto';
import { mapRole } from './perfil.mapper';

export function mapEmpleados(response: unknown): Empleado[] {
  if (!Array.isArray(response)) {
    throw new Error('La respuesta del listado de empleados debe ser una lista.');
  }

  return response.map((item: unknown, index: number) => {
    if (!isEmpleadoDto(item)) {
      throw new Error(`El empleado en la posición ${index + 1} tiene un formato no válido.`);
    }

    return {
      numeroEmpleado: item.numeroEmpleado,
      email: item.email,
      nombre: item.nombre,
      apellidos: item.apellidos,
      roles: mapRole(item.roles),
      operacion: (item.operacion ?? []).map(mapOperacion),
      ...(item.telefono != null ? { telefono: item.telefono } : {}),
      ...(item.especialidad != null ? { especialidad: item.especialidad } : {}),
      ...(item.departamento != null ? { departamento: item.departamento } : {}),
    };
  });
}

function isEmpleadoDto(value: unknown): value is DetalleEmpleadoDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item['numeroEmpleado'] === 'string' &&
    typeof item['email'] === 'string' &&
    typeof item['nombre'] === 'string' &&
    typeof item['apellidos'] === 'string' &&
    typeof item['roles'] === 'string' &&
    isOptionalString(item['telefono']) &&
    isOptionalString(item['especialidad']) &&
    isOptionalString(item['departamento']) &&
    (item['operacion'] == null ||
      (Array.isArray(item['operacion']) && item['operacion'].every(isOperacionDto)))
  );
}

function isOperacionDto(value: unknown): value is OperacionDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item['numeroOperacion'] === 'string' &&
    typeof item['descripcion'] === 'string' &&
    typeof item['empleadoId'] === 'number' &&
    typeof item['numeroEmpleado'] === 'string' &&
    typeof item['nombreEmpleado'] === 'string' &&
    typeof item['estado'] === 'string' &&
    typeof item['ordenTrabajoId'] === 'number' &&
    typeof item['numeroOrden'] === 'string'
  );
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
      throw new Error(`Estado de operación no reconocido: ${value}`);
  }
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value == null || typeof value === 'string';
}
