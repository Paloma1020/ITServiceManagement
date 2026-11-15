import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { OrdenTrabajo } from '../../domain/entities/ordenTrabajo';
import { OrdenesTrabajoRepository } from '../../domain/repositories/ordenes-trabajo.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapOrdenesTrabajo } from '../mappers/orden-trabajo.mapper';

@Injectable({ providedIn: 'root' })
export class OrdenesTrabajoHttpRepository extends OrdenesTrabajoRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);

  override getAll(): Observable<OrdenTrabajo[]> {
    const endpoint = this.config.workOrders;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de listado de órdenes de trabajo antes de realizar esta solicitud.',
      );
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de órdenes de trabajo.');
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de órdenes de trabajo.');
    }

    return this.http
      .request<unknown>(method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(map(mapOrdenesTrabajo));
  }
}
