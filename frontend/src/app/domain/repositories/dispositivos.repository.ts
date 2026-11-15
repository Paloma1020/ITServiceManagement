import { Observable } from 'rxjs';
import { DispositivoDetalle } from '../entities/dispositivo-detalle';

export abstract class DispositivosRepository {
  abstract getAssignedToCurrentClient(): Observable<DispositivoDetalle[]>;
}
