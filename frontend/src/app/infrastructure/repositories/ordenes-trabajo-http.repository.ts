import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { OrdenTrabajo } from '../../domain/entities/ordenTrabajo';
import { Estado } from '../../domain/enums/estado';
import { ActualizarEstado } from '../../domain/models/actualizar-estado.model';
import {
  ActualizarOrdenTrabajo,
  CrearOrdenTrabajo,
} from '../../domain/models/orden-trabajo.models';
import { OrdenesTrabajoRepository } from '../../domain/repositories/ordenes-trabajo.repository';
import { ActualizarEstadoDto } from '../dto/actualizar-estado.dto';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapOrdenTrabajo, mapOrdenesTrabajo } from '../mappers/orden-trabajo.mapper';
import { RegistrarOperacion } from '../../domain/models/registrar-operacion.model';
import { RegistrarOperacionDto } from '../dto/registrar-operacion.dto';
import { SessionService } from '../../core/auth/services/session.service';
import { UserRole } from '../../domain/enums/user-role';

@Injectable({ providedIn: 'root' })
export class OrdenesTrabajoHttpRepository extends OrdenesTrabajoRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);
  private readonly session = inject(SessionService);

  override getAll(): Observable<OrdenTrabajo[]> {
    const role = this.session.role();
    if (role !== UserRole.ADMIN && role !== UserRole.EMPLOYEE) {
      throw new Error('Solo los administradores y empleados pueden consultar órdenes de trabajo.');
    }
    const endpoint =
      role === UserRole.EMPLOYEE ? this.config.employeeWorkOrders : this.config.workOrders;
    if (!endpoint) {
      throw new Error('Configura el endpoint de órdenes asignadas al empleado.');
    }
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

  override getById(id: number): Observable<OrdenTrabajo> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la orden de trabajo debe ser un entero positivo.');
    }

    const endpoint = this.config.workOrderById;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de consulta de órdenes de trabajo antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de consulta de órdenes.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de consulta de órdenes.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error('Configura el marcador {id} en el endpoint de consulta de órdenes.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });

    return this.http.request<unknown>(method, url).pipe(
      map((response) => {
        const order = mapOrdenTrabajo(response);
        return order.id === undefined ? { ...order, id } : order;
      }),
    );
  }

  override create(order: CrearOrdenTrabajo): Observable<OrdenTrabajo> {
    const endpoint = this.config.createWorkOrder;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de creación de órdenes de trabajo antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de creación de órdenes.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de creación de órdenes.');
    }

    return this.http
      .request<unknown>(method, endpointUrl(this.config.baseUrl, endpoint), {
        body: order,
      })
      .pipe(map(mapOrdenTrabajo));
  }

  override update(id: number, order: ActualizarOrdenTrabajo): Observable<OrdenTrabajo> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la orden de trabajo debe ser un entero positivo.');
    }
    if (!Number.isSafeInteger(order.idEmpleado) || order.idEmpleado <= 0) {
      throw new Error('El identificador del empleado debe ser un entero positivo.');
    }

    const endpoint = this.config.updateWorkOrder;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de actualización de órdenes de trabajo antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de actualización de órdenes.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de actualización de órdenes.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error('Configura el marcador {id} en el endpoint de actualización de órdenes.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });

    return this.http.request<unknown>(method, url, { body: order }).pipe(map(mapOrdenTrabajo));
  }

  override updateState(id: number, update: ActualizarEstado): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la orden de trabajo debe ser un entero positivo.');
    }
    if (!Object.values(Estado).includes(update.estado)) {
      throw new Error('El estado de la orden de trabajo no es válido.');
    }

    const endpoint = this.config.updateWorkOrderState;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint para actualizar el estado de la orden antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'text') {
      throw new Error('Configura el formato de respuesta de texto para actualizar el estado.');
    }
    if (endpoint.method !== 'PATCH') {
      throw new Error('Configura el método PATCH para actualizar el estado de la orden.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error(
        'Configura el marcador {id} en el endpoint de actualización del estado de la orden.',
      );
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });
    const body: ActualizarEstadoDto = { estado: update.estado };

    return this.http
      .request(endpoint.method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }

  override delete(id: number): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0)
      throw new Error('El identificador de la orden debe ser un entero positivo.');
    const endpoint = this.config.deleteWorkOrder;
    if (
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'DELETE' ||
      !endpoint.url.includes('{id}')
    ) {
      throw new Error('Configura el endpoint DELETE de eliminación de órdenes.');
    }
    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });
    return this.http
      .request(endpoint.method, url, { responseType: 'text' })
      .pipe(map(() => undefined));
  }

  override registerOperation(
    idOrdenTrabajo: number,
    operation: RegistrarOperacion,
  ): Observable<void> {
    if (!Number.isSafeInteger(idOrdenTrabajo) || idOrdenTrabajo <= 0)
      throw new Error('El identificador de la orden debe ser un entero positivo.');
    if (!Number.isSafeInteger(operation.empleadoId) || operation.empleadoId <= 0)
      throw new Error('El identificador del empleado debe ser un entero positivo.');
    const endpoint = this.config.registerOperation;
    if (
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'POST' ||
      !endpoint.url.includes('{idOrdenTrabajo}')
    ) {
      throw new Error('Configura el endpoint POST de registro de operaciones.');
    }
    if (endpoint.responseKind !== 'text') {
      throw new Error('Configura el formato de respuesta de texto para registrar operaciones.');
    }
    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{idOrdenTrabajo}', encodeURIComponent(String(idOrdenTrabajo))),
    });
    const body: RegistrarOperacionDto = {
      descripcion: operation.descripcion,
      empleadoId: operation.empleadoId,
      estado: operation.estado,
    };
    return this.http
      .request(endpoint.method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }

  override deleteOperationWorkOrders(
    idOrdenTrabajo: number,
    idOperacion: number,
  ): Observable<void> {
    if (
      !Number.isSafeInteger(idOrdenTrabajo) ||
      idOrdenTrabajo <= 0 ||
      !Number.isSafeInteger(idOperacion) ||
      idOperacion <= 0
    ) {
      throw new Error('Los identificadores de orden y operación deben ser enteros positivos.');
    }
    const endpoint = this.config.deleteOperationWorkOrders;
    if (
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'DELETE' ||
      !endpoint.url.includes('{idOrdenTrabajo}') ||
      !endpoint.url.includes('{idOperacion}')
    ) {
      throw new Error('Configura el endpoint DELETE de eliminación de operaciones.');
    }
    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url
        .replace('{idOrdenTrabajo}', encodeURIComponent(String(idOrdenTrabajo)))
        .replace('{idOperacion}', encodeURIComponent(String(idOperacion))),
    });
    return this.http
      .request(endpoint.method, url, { responseType: 'text' })
      .pipe(map(() => undefined));
  }
}
