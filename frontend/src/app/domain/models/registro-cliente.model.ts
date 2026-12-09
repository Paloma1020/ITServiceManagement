export interface RegistroCliente {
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

export type ActualizarCliente = Pick<
  RegistroCliente,
  | 'nombre'
  | 'apellidos'
  | 'fechaNacimiento'
  | 'telefono'
  | 'telefonoEmpresa'
  | 'direccion'
  | 'email'
  | 'rol'
>;
