import { Observable } from 'rxjs';
import { Operacion } from '../entities/operacion';
import { OperacionDetalle } from '../entities/operacion-detalle';
import { ActualizarOperacion } from '../models/actualizar-operacion.model';
import { ActualizarEstadoOperacion } from '../models/actualizar-estadoOperacion.model';

export abstract class OperacionesRepository {
  abstract getAll(): Observable<Operacion[]>;
  abstract getById(id: number): Observable<OperacionDetalle>;
  abstract update(id: number, data: ActualizarOperacion): Observable<void>;
  abstract updateState(id: number, data: ActualizarEstadoOperacion): Observable<void>;
}
