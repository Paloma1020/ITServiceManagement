import { DispositivoDto } from './dispositivo.dto';
import { OperacionDto } from './operacion.dto';

export interface OrdenTrabajoDto {
  numeroOrden: string;
  descripcion: string;
  fechaEntrega: string;
  estado: string;
  numeroCliente: string;
  nombreCliente: string;
  numeroEmpleado: string;
  nombreEmpleado: string;
  dispositivo: DispositivoDto;
  operaciones: OperacionDto[];
}
