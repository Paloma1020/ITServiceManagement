import { Estado } from '../enums/estado';
import { Dispositivo } from './dispositivo';
import { Operacion } from './operacion';

export interface OrdenTrabajo {
  numeroOrden: string;
  descripcion: string;
  fechaEntrega: string;
  estado: Estado;

  // Cliente
  numeroCliente: string;
  nombreCliente: string;

  // Empleado
  numeroEmpleado: string;
  nombreEmpleado: string;

  dispositivo: Dispositivo;
  operaciones: Operacion[];
}
