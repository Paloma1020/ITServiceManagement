import { Estado } from '../enums/estado';

export interface CrearOrdenTrabajo {
  descripcion: string;
  fechaEntrega: string;
  estado: Estado;
  clienteId: number;
  dispositivoId: number;
  empleadoId: number;
}

export interface ActualizarOrdenTrabajo {
  descripcion: string;
  fechaEntrega: string;
  idEmpleado: number;
}
