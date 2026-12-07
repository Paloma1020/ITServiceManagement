import { Observable } from 'rxjs';
import { Notificacion } from '../entities/notificacion';

export abstract class NotificacionesRepository {
  abstract getForCurrentClient(): Observable<Notificacion[]>;
  abstract delete(id: number): Observable<void>;
}
