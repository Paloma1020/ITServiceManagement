import { Empleado } from '../../domain/entities/empleado';
import { DetalleEmpleadoDto } from '../dto/empleado.dto';
import { isOperacionDto, mapOperacion } from './operacion.mapper';
import { mapRole } from './perfil.mapper';

export function mapEmpleados(response: unknown): Empleado[] {
  if (!Array.isArray(response)) {
    throw new Error('La respuesta del listado de empleados debe ser una lista.');
  }

  return response.map((item: unknown, index: number) => {
    if (!isEmpleadoDto(item)) {
      throw new Error(`El empleado en la posición ${index + 1} tiene un formato no válido.`);
    }
    return mapEmpleadoDto(item);
  });
}

export function mapEmpleado(response: unknown): Empleado {
  if (!isEmpleadoDto(response)) {
    throw new Error('El empleado recibido tiene un formato no válido.');
  }

  return mapEmpleadoDto(response);
}

function mapEmpleadoDto(dto: DetalleEmpleadoDto): Empleado {
  const operaciones = (dto.operacion ?? []).map(mapOperacion);
  const id =
    dto.idEmpleado ??
    dto.id ??
    operaciones.find((operation) => operation.numeroEmpleado === dto.numeroEmpleado)
      ?.empleadoId;

  return {
    ...(id !== undefined && id !== null ? { id } : {}),
    numeroEmpleado: dto.numeroEmpleado,
    email: dto.email,
    nombre: dto.nombre,
    apellidos: dto.apellidos,
    roles: mapRole(dto.roles),
    operacion: operaciones,
    ...(dto.telefono != null ? { telefono: dto.telefono } : {}),
    ...(dto.especialidad != null ? { especialidad: dto.especialidad } : {}),
    ...(dto.departamento != null ? { departamento: dto.departamento } : {}),
  };
}

function isEmpleadoDto(value: unknown): value is DetalleEmpleadoDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    (item['idEmpleado'] == null ||
      (typeof item['idEmpleado'] === 'number' &&
        Number.isSafeInteger(item['idEmpleado']) &&
        item['idEmpleado'] > 0)) &&
    (item['id'] == null ||
      (typeof item['id'] === 'number' &&
        Number.isSafeInteger(item['id']) &&
        item['id'] > 0)) &&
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

function isOptionalString(value: unknown): value is string | null | undefined {
  return value == null || typeof value === 'string';
}
