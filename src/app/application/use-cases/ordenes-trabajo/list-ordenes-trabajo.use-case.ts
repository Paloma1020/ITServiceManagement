import type { Observable } from 'rxjs';
import type { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class ListOrdenesTrabajoUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}

  execute(): Observable<OrdenTrabajo[]> {
    return this.repository.getAll();
  }
}
