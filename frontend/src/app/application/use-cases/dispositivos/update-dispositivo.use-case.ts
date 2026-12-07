import type { Observable } from 'rxjs';
import type { ActualizarDispositivo } from '../../../domain/models/actualizar-dispositivo.model';
import type { DispositivosRepository } from '../../../domain/repositories/dispositivos.repository';

export class UpdateDispositivoUseCase {
  constructor(private readonly repository: DispositivosRepository) {}

  execute(id: number, device: ActualizarDispositivo): Observable<void> {
    return this.repository.update(id, device);
  }
}
