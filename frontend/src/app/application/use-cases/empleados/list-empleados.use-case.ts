import type { Observable } from 'rxjs';
import type { Empleado } from '../../../domain/entities/empleado';
import type { EmpleadosRepository } from '../../../domain/repositories/empleados.repository';

export class ListEmpleadosUseCase {
  constructor(private readonly repository: EmpleadosRepository) {}

  execute(): Observable<Empleado[]> {
    return this.repository.getAll();
  }
}
