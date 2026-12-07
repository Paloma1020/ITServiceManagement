import type { Observable } from 'rxjs';
import type { ActualizarEstado } from '../../../domain/models/actualizar-estado.model';
import type { OperacionesRepository } from '../../../domain/repositories/operaciones.repository';

export class UpdateOperacionEstadoUseCase {
  constructor(private readonly repository: OperacionesRepository) {}

  execute(id: number, data: ActualizarEstado): Observable<void> {
    return this.repository.updateState(id, data);
  }
}
