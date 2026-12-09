import { UserRole } from '../enums/user-role';

export interface RegistroEmpleado {
  email: string;
  password: string;
  roles: UserRole;
  numeroEmpleado?: string;
  nombre: string;
  apellidos: string;
  telefono: string;
  especialidad: string;
  departamento: string;
}

export type ActualizarEmpleado = Pick<
  RegistroEmpleado,
  'email' | 'roles' | 'nombre' | 'apellidos' | 'telefono' | 'especialidad' | 'departamento'
>;
