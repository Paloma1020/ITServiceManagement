import { Observable } from 'rxjs';
import { Operacion } from '../entities/operacion';
import { ActualizarOperacion } from '../models/actualizar-operacion.model';
import { ActualizarEstado } from '../models/actualizar-estado.model';

export abstract class OperacionesRepository {
  abstract getAll(): Observable<Operacion[]>;
  abstract getById(id: number): Observable<Operacion>;
  abstract update(id: number, data: ActualizarOperacion): Observable<void>;
  abstract updateState(id: number, data: ActualizarEstado): Observable<void>;
}
