import type { Observable } from 'rxjs';
import type { Notificacion } from '../../../domain/entities/notificacion';
import type { NotificacionesRepository } from '../../../domain/repositories/notificaciones.repository';

export class ListMisNotificacionesUseCase {
  constructor(private readonly repository: NotificacionesRepository) {}

  execute(): Observable<Notificacion[]> {
    return this.repository.getForCurrentClient();
  }
}
