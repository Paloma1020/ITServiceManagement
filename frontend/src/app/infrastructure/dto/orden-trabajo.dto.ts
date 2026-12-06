import { DispositivoDto } from './dispositivo.dto';
import { OperacionDto } from './operacion.dto';

export interface OrdenTrabajoDto {
  idOrdenTrabajo?: number | null;
  id?: number | null;
  numeroOrden: string;
  descripcion: string;
  fechaEntrega: string;
  dateCreation?: string | null;
  dateUpdate?: string | null;
  estado: string;
  clienteId?: number | null;
  numeroCliente: string;
  nombreCliente: string;
  empleadoId?: number | null;
  idEmpleado?: number | null;
  numeroEmpleado: string;
  nombreEmpleado: string;
  dispositivo: DispositivoDto;
  operaciones: OperacionDto[];
}
