import type { Observable } from 'rxjs';
import type { RegistrarDispositivo } from '../../../domain/models/registrar-dispositivo.model';
import type { ClientesRepository } from '../../../domain/repositories/clientes.repository';

export class RegisterClienteDispositivoUseCase {
  constructor(private readonly repository: ClientesRepository) {}
  execute(idCliente: number, device: RegistrarDispositivo): Observable<void> { return this.repository.registerDevice(idCliente, device); }
}
