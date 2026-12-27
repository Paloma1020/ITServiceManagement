import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Operacion } from '../../domain/entities/operacion';
import { OperacionesRepository } from '../../domain/repositories/operaciones.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapOperacion } from '../mappers/operacion.mapper';
import { mapDetalleOperacion } from '../mappers/operacion.mapper';
import { ActualizarOperacion } from '../../domain/models/actualizar-operacion.model';
import { ActualizarOperacionDto } from '../dto/actualizar-operacion.dto';
import { SessionService } from '../../core/auth/services/session.service';
import { UserRole } from '../../domain/enums/user-role';
import { ActualizarEstadoDto } from '../dto/actualizar-estado.dto';
import { ActualizarEstadoOperacion } from '../../domain/models/actualizar-estadoOperacion.model';
import { EstadoOperacion } from '../../domain/enums/estadoOperacion';
import { OperacionDetalle } from '../../domain/entities/operacion-detalle';

@Injectable({ providedIn: 'root' })
export class OperacionesHttpRepository extends OperacionesRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);
  private readonly session = inject(SessionService);

  override getById(id: number): Observable<OperacionDetalle> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la operación debe ser un entero positivo.');
    }

    const endpoint = this.config.operationById;
    if (!endpoint || !isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de consulta de operaciones antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de consulta de operaciones.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de consulta de operaciones.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error('Configura el marcador {id} en el endpoint de consulta de operaciones.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });

    return this.http.request<unknown>(method, url).pipe(
      map((response) => {
        const operation = mapDetalleOperacion(response);
        return operation.idOperacion === undefined ? { ...operation, id } : operation;
      }),
    );
  }

  override getAll(): Observable<Operacion[]> {
    const role = this.session.role();
    if (role !== UserRole.ADMIN && role !== UserRole.EMPLOYEE) {
      throw new Error('Solo los administradores y empleados pueden consultar operaciones.');
    }
    const endpoint =
      role === UserRole.EMPLOYEE ? this.config.employeeOperations : this.config.operations;
    if (!endpoint) {
      throw new Error('Configura el endpoint de operaciones asignadas al empleado.');
    }
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'GET') {
      throw new Error(
        role === UserRole.EMPLOYEE
          ? 'Configura el endpoint de operaciones asignadas al empleado.'
          : 'Configura el endpoint de listado de operaciones.',
      );
    }
    return this.http
      .request<unknown>(endpoint.method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(
        map((response) => {
          if (!Array.isArray(response))
            throw new Error('La respuesta del listado de operaciones debe ser una lista.');
          return response.map((item) => mapOperacion(item));
        }),
      );
  }

  override updateState(id: number, data: ActualizarEstadoOperacion): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la operación debe ser un entero positivo.');
    }
    if (!Object.values(EstadoOperacion).includes(data.estado)) {
      throw new Error('El estado de la operación no es válido.');
    }

    const endpoint = this.config.updateOperationState;
    if (!endpoint) {
      throw new Error('Configura el endpoint PATCH de actualización del estado de la operación.');
    }
    if (
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'PATCH' ||
      !endpoint.url.includes('{id}') ||
      endpoint.responseKind !== 'text'
    ) {
      throw new Error('Configura el endpoint PATCH de actualización del estado de la operación.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });
    const body: ActualizarEstadoDto = { estado: data.estado };

    return this.http
      .request(endpoint.method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }

  override update(id: number, data: ActualizarOperacion): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la operación debe ser un entero positivo.');
    }
    if (!data.descripcion.trim()) {
      throw new Error('La descripción de la operación es obligatoria.');
    }
    if (!Number.isSafeInteger(data.empleadoId) || data.empleadoId <= 0) {
      throw new Error('El identificador del empleado debe ser un entero positivo.');
    }
    if (!Object.values(EstadoOperacion).includes(data.estado)) {
      throw new Error('El estado de la operación no es válido.');
    }

    const endpoint = this.config.updateOperation;
    if (
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'PUT' ||
      !endpoint.url.includes('{id}')
    ) {
      throw new Error('Configura el endpoint PUT de actualización de operaciones.');
    }
    if (endpoint.responseKind !== 'text') {
      throw new Error('Configura la respuesta de texto para la actualización de operaciones.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });
    const body: ActualizarOperacionDto = {
      descripcion: data.descripcion,
      empleadoId: data.empleadoId,
      estado: data.estado,
    };

    return this.http
      .request(endpoint.method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }
}
