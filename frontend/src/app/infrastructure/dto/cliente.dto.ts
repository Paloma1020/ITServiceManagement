import { DispositivoDto } from './dispositivo.dto';

export interface DetalleClienteDto {
  idCliente?: number | null;
  id?: number | null;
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
