import { Observable } from 'rxjs';
import { Empleado } from '../entities/empleado';
import { ActualizarEmpleado } from '../models/registro-empleado.model';
import { RegistroEmpleado } from '../models/registro-empleado.model';

export abstract class EmpleadosRepository {
  abstract getAll(): Observable<Empleado[]>;
  abstract getById(id: number): Observable<Empleado>;
  abstract create(data: RegistroEmpleado): Observable<Empleado>;
  abstract update(id: number, data: ActualizarEmpleado): Observable<Empleado>;
  abstract delete(id: number): Observable<void>;
}
