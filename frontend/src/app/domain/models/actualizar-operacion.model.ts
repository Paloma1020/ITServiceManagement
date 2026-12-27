import { Estado } from '../enums/estado';
import { EstadoOperacion } from '../enums/estadoOperacion';

export interface ActualizarOperacion {
  descripcion: string;
  empleadoId: number;
  estado: EstadoOperacion;
}
