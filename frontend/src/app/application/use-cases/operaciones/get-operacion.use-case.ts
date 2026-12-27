import type { Observable } from 'rxjs';
import type { OperacionDetalle } from '../../../domain/entities/operacion-detalle';
import type { OperacionesRepository } from '../../../domain/repositories/operaciones.repository';

export class GetOperacionUseCase {
  constructor(private readonly repository: OperacionesRepository) {}

  execute(id: number): Observable<OperacionDetalle> {
    return this.repository.getById(id);
  }
}
