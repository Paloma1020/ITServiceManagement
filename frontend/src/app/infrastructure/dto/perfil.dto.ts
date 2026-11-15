export interface PerfilDto {
  email: string;
  role: 'CLIENTE' | 'EMPLOYEE' | 'ADMIN';
  nombre: string;
  apellidos: string;
  telefono: string;
  departamento?: string;
  especialidad?: string;
}
