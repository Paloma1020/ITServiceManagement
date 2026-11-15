import type { Observable } from 'rxjs';
import type { Cliente } from '../../../domain/entities/cliente';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class ListClientesUseCase {
  constructor(private readonly repository: ClientesRepository) {}

  execute(): Observable<Cliente[]> {
    return this.repository.getAll();
  }
}
