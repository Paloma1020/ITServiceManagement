import type { Observable } from 'rxjs';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class DeleteOrdenTrabajoUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}
  execute(id: number): Observable<void> { return this.repository.delete(id); }
}
