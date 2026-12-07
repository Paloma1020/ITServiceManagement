export interface Notificacion {
  id: number;
  numeroNotificacion: string;
  mensaje: string;
  fecha: string;
  clienteId: number | null;
  ordenTrabajoId: number | null;
}
