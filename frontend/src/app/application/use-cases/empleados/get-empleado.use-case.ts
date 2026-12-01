import type { Observable } from 'rxjs';
import type { Empleado } from '../../../domain/entities/empleado';
import type { EmpleadosRepository } from '../../../domain/repositories/empleados.repository';

export class GetEmpleadoUseCase {
  constructor(private readonly repository: EmpleadosRepository) {}

  execute(id: number): Observable<Empleado> {
    return this.repository.getById(id);
  }
}
