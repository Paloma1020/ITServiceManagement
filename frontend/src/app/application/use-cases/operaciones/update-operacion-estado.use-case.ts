import type { Observable } from 'rxjs';
import type { ActualizarEstadoOperacion } from '../../../domain/models/actualizar-estadoOperacion.model';
import type { OperacionesRepository } from '../../../domain/repositories/operaciones.repository';

export class UpdateOperacionEstadoUseCase {
  constructor(private readonly repository: OperacionesRepository) {}

  execute(id: number, data: ActualizarEstadoOperacion): Observable<void> {
    return this.repository.updateState(id, data);
  }
}
