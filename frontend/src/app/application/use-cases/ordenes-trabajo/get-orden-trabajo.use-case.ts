import type { Observable } from 'rxjs';
import type { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class GetOrdenTrabajoUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}

  execute(id: number): Observable<OrdenTrabajo> {
    return this.repository.getById(id);
  }
}
