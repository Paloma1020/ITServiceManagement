import { EstadoOperacion } from '../enums/estadoOperacion';

export interface OperacionDetalle {
  // Operación
  idOperacion?: number;
  numeroOperacion: string;
  descripcion: string;
  estado: EstadoOperacion;
  dateCreation?: string | null;
  dateUpdate?: string | null;

  // Empleado
  empleadoId: number;
  numeroEmpleado: string;
  nombreEmpleado: string;

  // Orden de trabajo
  ordenTrabajoId: number;
  numeroOrden: string;

  // Dispositivo
  idDispositivo: number;
  numeroDispositivo: string;
  tipo: string;
  marca: string;
  modelo: string;
  numSerie: string;
  descriDispo: string;
}
