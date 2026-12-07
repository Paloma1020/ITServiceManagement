import type { Observable } from 'rxjs';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class DeleteClienteUseCase {
  constructor(private readonly repository: ClientesRepository) {}
  execute(id: number): Observable<void> { return this.repository.delete(id); }
}
