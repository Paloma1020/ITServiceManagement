import { Dispositivo } from './dispositivo';

export interface DispositivoDetalle extends Dispositivo {
  idCliente?: number;
  nombreCliente?: string;
}
