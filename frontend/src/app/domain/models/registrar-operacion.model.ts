import { EstadoOperacion } from '../enums/estadoOperacion';

export interface RegistrarOperacion {
  descripcion: string;
  empleadoId: number;
  estado: EstadoOperacion;
}
