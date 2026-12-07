import type { Observable } from 'rxjs';
import type { ActualizarEstado } from '../../../domain/models/actualizar-estado.model';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class UpdateEstadoOrdenTrabajoUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}

  execute(id: number, update: ActualizarEstado): Observable<void> {
    return this.repository.updateState(id, update);
  }
}
