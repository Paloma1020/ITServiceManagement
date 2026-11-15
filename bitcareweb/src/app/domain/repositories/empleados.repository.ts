import { Observable } from 'rxjs';
import { Empleado } from '../entities/empleado';

export abstract class EmpleadosRepository {
  abstract getAll(): Observable<Empleado[]>;
}
