import { OperacionDto } from './operacion.dto';

export interface DetalleEmpleadoDto {
  idEmpleado?: number | null;
  id?: number | null;
  numeroEmpleado: string;
  email: string;
  nombre: string;
  apellidos: string;
  telefono?: string | null;
  especialidad?: string | null;
  departamento?: string | null;
  roles: string;
  operacion: OperacionDto[] | null;
}