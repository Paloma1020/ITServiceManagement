import { Estado } from '../enums/estado';

export interface ActualizarDispositivo {
  tipo: string;
  marca: string;
  modelo: string;
  numSerie: string;
  descripcion: string;
  estado?: Estado;
}
