export interface ActualizarDispositivoDto {
  tipo: string;
  marca: string;
  modelo: string;
  numSerie: string;
  descripcion: string;
  estado?: string;
}
