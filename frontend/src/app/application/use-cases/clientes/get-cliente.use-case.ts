import type { Observable } from 'rxjs';
import type { Cliente } from '../../../domain/entities/cliente';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class GetClienteUseCase {
  constructor(private readonly repository: ClientesRepository) {}

  execute(id: number): Observable<Cliente> {
    return this.repository.getById(id);
  }
}
