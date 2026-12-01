import type { Observable } from 'rxjs';
import type { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import type { CrearOrdenTrabajo } from '../../../domain/models/orden-trabajo.models';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class CreateOrdenTrabajoUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}

  execute(order: CrearOrdenTrabajo): Observable<OrdenTrabajo> {
    return this.repository.create(order);
  }
}
