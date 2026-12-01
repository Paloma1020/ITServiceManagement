import type { Observable } from 'rxjs';
import type { Operacion } from '../../../domain/entities/operacion';
import type { OperacionesRepository } from '../../../domain/repositories/operaciones.repository';

export class ListOperacionesUseCase {
  constructor(private readonly repository: OperacionesRepository) {}
  execute(): Observable<Operacion[]> { return this.repository.getAll(); }
}
