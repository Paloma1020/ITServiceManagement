import type { Observable } from 'rxjs';
import type { RegistrarOperacion } from '../../../domain/models/registrar-operacion.model';
import type { OrdenesTrabajoRepository } from '../../../domain/repositories/ordenes-trabajo.repository';

export class RegisterOperacionUseCase {
  constructor(private readonly repository: OrdenesTrabajoRepository) {}
  execute(idOrdenTrabajo: number, operation: RegistrarOperacion): Observable<void> {
    return this.repository.registerOperation(idOrdenTrabajo, operation);
  }
}
