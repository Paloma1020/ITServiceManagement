export interface DispositivoDto {
  idDispositivo?: number | null;
  id?: number | null;
  numeroDispositivo: string;
  tipo: string;
  marca?: string | null;
  modelo?: string | null;
  numSerie?: string | null;
  descripcion?: string | null;
  fechaRegistro: string;
  estado?: string | null;
}
