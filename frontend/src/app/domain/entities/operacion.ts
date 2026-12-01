import { Estado } from '../enums/estado';

export interface Operacion {
  id?: number;
  numeroOperacion: string;
  descripcion: string;
  empleadoId: number;
  numeroEmpleado: string;
  nombreEmpleado: string;
  estado: Estado;
  ordenTrabajoId: number;
  numeroOrden: string;
}
