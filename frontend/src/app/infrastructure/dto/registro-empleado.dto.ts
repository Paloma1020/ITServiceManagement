export interface RegistroEmpleadoDto {
  email: string;
  password: string;
  roles: string;
  numeroEmpleado?: string;
  nombre: string;
  apellidos: string;
  telefono: string;
  especialidad: string;
  departamento: string;
}

export type ActualizarEmpleadoDto = Omit<
  RegistroEmpleadoDto,
  'password' | 'numeroEmpleado'
>;
