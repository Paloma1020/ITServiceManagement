import { Cliente } from '../../domain/entities/cliente';
import { Dispositivo } from '../../domain/entities/dispositivo';
import { Estado } from '../../domain/enums/estado';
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
    return mapClienteDto(item);
  });
}

export function mapCliente(response: unknown): Cliente {
  if (!isClienteDto(response)) {
    throw new Error('El cliente recibido tiene un formato no válido.');
  }

  return mapClienteDto(response);
}

function mapClienteDto(dto: DetalleClienteDto): Cliente {
  if (!isLocalDate(dto.fechaNacimiento)) {
    throw new Error(`La fecha de nacimiento del cliente ${dto.numeroCliente} no es válida.`);
  }
  return {
    ...(dto.idCliente != null ? { id: dto.idCliente } : dto.id != null ? { id: dto.id } : {}),
    numeroCliente: dto.numeroCliente,
    nombre: dto.nombre,
    apellidos: dto.apellidos,
    ...(dto.email != null ? { email: dto.email } : {}),
    fechaNacimiento: dto.fechaNacimiento,
    ...(dto.telefono != null ? { telefono: dto.telefono } : {}),
    ...(dto.telefonoEmpresa != null ? { telefonoEmpresa: dto.telefonoEmpresa } : {}),
    ...(dto.direccion != null ? { direccion: dto.direccion } : {}),
    ...(dto.dispositivos != null ? { dispositivos: dto.dispositivos.map(mapDispositivo) } : {}),
  };
}

function isClienteDto(value: unknown): value is DetalleClienteDto {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    (item['idCliente'] == null ||
      (typeof item['idCliente'] === 'number' &&
        Number.isSafeInteger(item['idCliente']) &&
        item['idCliente'] > 0)) &&
    (item['id'] == null ||
      (typeof item['id'] === 'number' && Number.isSafeInteger(item['id']) && item['id'] > 0)) &&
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
    (item['idDispositivo'] == null ||
      (typeof item['idDispositivo'] === 'number' &&
        Number.isSafeInteger(item['idDispositivo']) &&
        item['idDispositivo'] > 0)) &&
    (item['id'] == null ||
      (typeof item['id'] === 'number' && Number.isSafeInteger(item['id']) && item['id'] > 0)) &&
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
    estado: dto.estado != null ? mapEstado(dto.estado) : Estado.PENDIENTE,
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
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}
