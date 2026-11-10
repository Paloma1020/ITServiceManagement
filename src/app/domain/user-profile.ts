import { UserRole } from './user-role';

export interface UserProfile {
  email: string;
  role: UserRole;
  nombre: string;
  apellidos: string;
  telefono: string;
  departamento?: string;
  especialidad?: string;
}
