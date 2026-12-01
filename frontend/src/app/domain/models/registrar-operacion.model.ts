import { Estado } from '../enums/estado';

export interface RegistrarOperacion {
  descripcion: string;
  empleadoId: number;
  estado: Estado;
}
