import type { Observable } from 'rxjs';
import type { Empleado } from '../../../domain/entities/empleado';
import type { ActualizarEmpleado } from '../../../domain/models/registro-empleado.model';
import type { EmpleadosRepository } from '../../../domain/repositories/empleados.repository';

export class UpdateEmpleadoUseCase {
  constructor(private readonly repository: EmpleadosRepository) {}
  execute(id: number, data: ActualizarEmpleado): Observable<Empleado> { return this.repository.update(id, data); }
}
