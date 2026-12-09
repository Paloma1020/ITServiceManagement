import type { Observable } from 'rxjs';
import type { Cliente } from '../../../domain/entities/cliente';
import type { ActualizarCliente } from '../../../domain/models/registro-cliente.model';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class UpdateClienteUseCase {
  constructor(private readonly repository: ClientesRepository) {}
  execute(id: number, data: ActualizarCliente): Observable<Cliente> { return this.repository.update(id, data); }
}
