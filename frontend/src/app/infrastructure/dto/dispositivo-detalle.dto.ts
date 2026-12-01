import { DispositivoDto } from './dispositivo.dto';

export interface DispositivoDetalleDto extends DispositivoDto {
  idCliente?: number | null;
  nombreCliente?: string | null;
}
