export interface NotificacionDto {
  id: number | string;
  numeroNotificacion: string;
  mensaje: string;
  fecha: string | number[];
  clienteId?: number | string | null;
  ordenTrabajoId?: number | string | null;
}
