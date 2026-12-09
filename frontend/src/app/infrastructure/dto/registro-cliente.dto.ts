export interface RegistroClienteDto {
  numeroCliente?: string;
  nombre: string;
  apellidos: string;
  fechaNacimiento: string;
  telefono: string;
  telefonoEmpresa: string;
  direccion: string;
  email: string;
  password: string;
  rol: string;
}

export type ActualizarClienteDto = Omit<RegistroClienteDto, 'password' | 'numeroCliente'>;
