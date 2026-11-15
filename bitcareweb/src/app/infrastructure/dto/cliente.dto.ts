import { DispositivoDto } from './dispositivo.dto';

export interface DetalleClienteDto {
  numeroCliente: string;
  nombre: string;
  apellidos: string;
  email?: string | null;
  fechaNacimiento: string;
  telefono?: string | null;
  telefonoEmpresa?: string | null;
  direccion?: string | null;
  dispositivos?: DispositivoDto[] | null;
}
