import { Cliente } from '../../domain/entities/cliente';
import { Dispositivo } from '../../domain/entities/dispositivo';
import { DetalleClienteDto } from '../dto/cliente.dto';
import { DispositivoDto } from '../dto/dispositivo.dto';

export function mapClientes(response: unknown): Cliente[] {
  if (!Array.isArray(response)) {
    throw new Error('La respuesta del listado de clientes debe ser una lista.');
  }

  return response.map((item: unknown, index: number) => {
    if (!isClienteDto(item)) {
      throw new Error(`El cliente en la posición ${index + 1} tiene un formato no válido.`);
    }

    if (!isLocalDate(item.fechaNacimiento)) {
      throw new Error(`La fecha de nacimiento del cliente ${item.numeroCliente} no es válida.`);
    }

    return {
      numeroCliente: item.numeroCliente,
      nombre: item.nombre,
      apellidos: item.apellidos,
      ...(item.email != null ? { email: item.email } : {}),
      fechaNacimiento: item.fechaNacimiento,
      ...(item.telefono != null ? { telefono: item.telefono } : {}),
      ...(item.telefonoEmpresa != null ? { telefonoEmpresa: item.telefonoEmpresa } : {}),
      ...(item.direccion != null ? { direccion: item.direccion } : {}),
      ...(item.dispositivos != null
        ? { dispositivos: item.dispositivos.map(mapDispositivo) }
        : {}),
    };
  });
}

function isClienteDto(value: unknown): value is DetalleClienteDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item['numeroCliente'] === 'string' &&
    typeof item['nombre'] === 'string' &&
    typeof item['apellidos'] === 'string' &&
    isOptionalString(item['email']) &&
    typeof item['fechaNacimiento'] === 'string' &&
    isOptionalString(item['telefono']) &&
    isOptionalString(item['telefonoEmpresa']) &&
    isOptionalString(item['direccion']) &&
    (item['dispositivos'] == null ||
      (Array.isArray(item['dispositivos']) && item['dispositivos'].every(isDispositivoDto)))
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
