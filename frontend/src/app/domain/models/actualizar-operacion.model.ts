import { Estado } from '../enums/estado';

export interface ActualizarOperacion {
  descripcion: string;
  empleadoId: number;
  estado: Estado;
}
