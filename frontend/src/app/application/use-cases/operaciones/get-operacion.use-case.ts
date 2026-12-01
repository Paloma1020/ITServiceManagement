import type { Observable } from 'rxjs';
import type { Operacion } from '../../../domain/entities/operacion';
import type { OperacionesRepository } from '../../../domain/repositories/operaciones.repository';

export class GetOperacionUseCase {
  constructor(private readonly repository: OperacionesRepository) {}

  execute(id: number): Observable<Operacion> {
    return this.repository.getById(id);
  }
}
