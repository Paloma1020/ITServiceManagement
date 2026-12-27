import { EstadoOperacion } from '../enums/estadoOperacion';

export interface Operacion {
  id?: number;
  numeroOperacion: string;
  descripcion: string;
  dateCreation?: string | null;
  dateUpdate?: string | null;
  empleadoId: number;
  numeroEmpleado: string;
  nombreEmpleado: string;
  estado: EstadoOperacion;
  ordenTrabajoId: number;
  numeroOrden: string;
}
