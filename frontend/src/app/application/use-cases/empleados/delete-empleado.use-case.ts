import type { Observable } from 'rxjs';
import type { EmpleadosRepository } from '../../../domain/repositories/empleados.repository';

export class DeleteEmpleadoUseCase {
  constructor(private readonly repository: EmpleadosRepository) {}
  execute(id: number): Observable<void> { return this.repository.delete(id); }
}
