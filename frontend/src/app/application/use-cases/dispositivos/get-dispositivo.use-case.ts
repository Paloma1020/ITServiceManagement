import type { Observable } from 'rxjs';
import type { DispositivoDetalle } from '../../../domain/entities/dispositivo-detalle';
import type { DispositivosRepository } from '../../../domain/repositories/dispositivos.repository';

export class GetDispositivoUseCase {
  constructor(private readonly repository: DispositivosRepository) {}
  execute(id: number): Observable<DispositivoDetalle> { return this.repository.getById(id); }
}
