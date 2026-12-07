import type { Observable } from 'rxjs';
import type { NotificacionesRepository } from '../../../domain/repositories/notificaciones.repository';

export class DeleteNotificacionUseCase {
  constructor(private readonly repository: NotificacionesRepository) {}

  execute(id: number): Observable<void> {
    return this.repository.delete(id);
  }
}
