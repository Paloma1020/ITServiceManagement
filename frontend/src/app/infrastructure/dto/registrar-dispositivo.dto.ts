export interface RegistrarDispositivoDto {
  tipo: string;
  marca?: string | null;
  modelo?: string | null;
  numSerie?: string | null;
  descripcion?: string | null;
}
