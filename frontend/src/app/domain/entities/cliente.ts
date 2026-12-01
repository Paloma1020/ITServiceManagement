import { Dispositivo } from '../entities/dispositivo';

export interface Cliente {
  id?: number;
  numeroCliente: string;
  nombre: string;
  apellidos: string;
  email?: string;
  fechaNacimiento: string;
  telefono?: string;
  telefonoEmpresa?: string;
  direccion?: string;
  dispositivos?: Dispositivo[];
}
