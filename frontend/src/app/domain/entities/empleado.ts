import { UserRole } from '../enums/user-role';
import { Operacion } from './operacion';

export interface Empleado {
  id?: number;
  numeroEmpleado: string;
  email: string;
  nombre: string;
  apellidos: string;
  telefono?: string;
  especialidad?: string;
  departamento?: string;
  roles: UserRole;
  operacion: Operacion[];
}
