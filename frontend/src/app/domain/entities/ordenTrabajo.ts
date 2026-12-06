import { Estado } from '../enums/estado';
import { Dispositivo } from './dispositivo';
import { Operacion } from './operacion';

export interface OrdenTrabajo {
  id?: number;
  numeroOrden: string;
  descripcion: string;
  fechaEntrega: string;
  dateCreation?: string | null;
  dateUpdate?: string | null;
  estado: Estado;

  // Cliente
  numeroCliente: string;
  nombreCliente: string;

  // Empleado
  idEmpleado?: number;
  numeroEmpleado: string;
  nombreEmpleado: string;

  dispositivo: Dispositivo;
  operaciones: Operacion[];
}
