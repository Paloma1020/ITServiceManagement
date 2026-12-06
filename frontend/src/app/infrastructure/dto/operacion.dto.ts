export interface OperacionDto {
  idOperacion?: number | null;
  id?: number | null;
  numeroOperacion: string;
  descripcion: string;
  dateCreation?: string | null;
  dateUpdate?: string | null;
  empleadoId: number;
  numeroEmpleado: string;
  nombreEmpleado: string;
  estado: string;
  ordenTrabajoId: number;
  numeroOrden: string;
}
