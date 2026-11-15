import { UserRole } from '../enums/user-role';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  role: UserRole;
}

export interface RegistrationData {
  email: string;
  password: string;
  nombre: string;
  apellidos: string;
  direccion: string;
  fechaNacimiento: string;
  telefono: string;
  telefonoEmpresa?: string;
}
