import type { Observable } from 'rxjs';
import type { DispositivoDetalle } from '../../../domain/entities/dispositivo-detalle';
import type { DispositivosRepository } from '../../../domain/repositories/dispositivos.repository';

export class ListDispositivosClienteActualUseCase {
  constructor(private readonly repository: DispositivosRepository) {}

  execute(): Observable<DispositivoDetalle[]> {
    return this.repository.getAssignedToCurrentClient();
  }
}
