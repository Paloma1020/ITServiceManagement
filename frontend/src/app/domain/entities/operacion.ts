import { Estado } from '../enums/estado';

export interface Operacion {
  id?: number;
  numeroOperacion: string;
  descripcion: string;
  dateCreation?: string | null;
  dateUpdate?: string | null;
  empleadoId: number;
  numeroEmpleado: string;
  nombreEmpleado: string;
  estado: Estado;
  ordenTrabajoId: number;
  numeroOrden: string;
}
