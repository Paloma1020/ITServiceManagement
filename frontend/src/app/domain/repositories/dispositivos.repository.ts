import { Observable } from 'rxjs';
import { DispositivoDetalle } from '../entities/dispositivo-detalle';
import { Dispositivo } from '../entities/dispositivo';
import { ActualizarDispositivo } from '../models/actualizar-dispositivo.model';

export abstract class DispositivosRepository {
  abstract getAssignedToCurrentClient(): Observable<DispositivoDetalle[]>;
  abstract getAll(): Observable<DispositivoDetalle[]>;
  abstract getById(id: number): Observable<DispositivoDetalle>;
  abstract update(id: number, device: ActualizarDispositivo): Observable<void>;
}
