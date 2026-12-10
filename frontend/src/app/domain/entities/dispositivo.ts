import { Estado } from '../enums/estado';

export interface Dispositivo {
  id?: number;
  numeroDispositivo: string;
  tipo: string;
  marca?: string;
  modelo?: string;
  numSerie?: string;
  descripcion?: string;
  fechaRegistro: string;
  estado?: Estado;
}
