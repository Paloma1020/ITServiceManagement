import { Observable } from 'rxjs';
import { OrdenTrabajo } from '../entities/ordenTrabajo';
import { ActualizarEstado } from '../models/actualizar-estado.model';
import { ActualizarOrdenTrabajo, CrearOrdenTrabajo } from '../models/orden-trabajo.models';
import { RegistrarOperacion } from '../models/registrar-operacion.model';

export abstract class OrdenesTrabajoRepository {
  abstract getAll(): Observable<OrdenTrabajo[]>;
  abstract getById(id: number): Observable<OrdenTrabajo>;
  abstract create(order: CrearOrdenTrabajo): Observable<OrdenTrabajo>;
  abstract update(id: number, order: ActualizarOrdenTrabajo): Observable<OrdenTrabajo>;
  abstract updateState(id: number, update: ActualizarEstado): Observable<void>;
  abstract delete(id: number): Observable<void>;
  abstract registerOperation(
    idOrdenTrabajo: number,
    operation: RegistrarOperacion,
  ): Observable<void>;
  abstract deleteOperationWorkOrders(idOrdenTrabajo: number, idOperacion: number): Observable<void>;
}
