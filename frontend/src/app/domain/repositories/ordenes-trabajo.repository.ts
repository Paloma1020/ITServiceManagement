import { Observable } from 'rxjs';
import { OrdenTrabajo } from '../entities/ordenTrabajo';

export abstract class OrdenesTrabajoRepository {
  abstract getAll(): Observable<OrdenTrabajo[]>;
}
