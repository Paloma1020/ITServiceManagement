export interface DispositivoDto {
  numeroDispositivo: string;
  tipo: string;
  marca?: string | null;
  modelo?: string | null;
  numSerie?: string | null;
  descripcion?: string | null;
  fechaRegistro: string;
}
