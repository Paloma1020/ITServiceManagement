import type { Observable } from 'rxjs';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class DeleteClienteDispositivoUseCase {
  constructor(private readonly repository: ClientesRepository) {}
  execute(idCliente: number, idDispositivo: number): Observable<void> { return this.repository.deleteDevice(idCliente, idDispositivo); }
}
