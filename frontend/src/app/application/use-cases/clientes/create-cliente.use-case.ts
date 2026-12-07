import type { Observable } from 'rxjs';
import type { Cliente } from '../../../domain/entities/cliente';
import type { RegistroCliente } from '../../../domain/models/registro-cliente.model';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class CreateClienteUseCase {
  constructor(private readonly repository: ClientesRepository) {}
  execute(data: RegistroCliente): Observable<Cliente> { return this.repository.create(data); }
}
