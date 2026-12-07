import type { Observable } from 'rxjs';
import type { ActualizarOperacion } from '../../../domain/models/actualizar-operacion.model';
import type { OperacionesRepository } from '../../../domain/repositories/operaciones.repository';

export class UpdateOperacionUseCase {
  constructor(private readonly repository: OperacionesRepository) {}

  execute(id: number, data: ActualizarOperacion): Observable<void> {
    return this.repository.update(id, data);
  }
}
