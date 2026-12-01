import type { Observable } from 'rxjs';
import type { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import type { ActualizarOrdenTrabajo } from '../../../domain/models/orden-trabajo.models';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class UpdateOrdenTrabajoUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}

  execute(id: number, order: ActualizarOrdenTrabajo): Observable<OrdenTrabajo> {
    return this.repository.update(id, order);
  }
}
