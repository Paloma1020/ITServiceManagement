import type { Observable } from 'rxjs';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class DeleteOperacionUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}
  execute(idOrdenTrabajo: number, idOperacion: number): Observable<void> {
    return this.repository.deleteOperationWorkOrders(idOrdenTrabajo, idOperacion);
  }
}
