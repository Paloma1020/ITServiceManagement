import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Empleado } from '../../domain/entities/empleado';
import { EmpleadosRepository } from '../../domain/repositories/empleados.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapEmpleado, mapEmpleados } from '../mappers/empleado.mapper';
import { ActualizarEmpleado, RegistroEmpleado } from '../../domain/models/registro-empleado.model';
import { ActualizarEmpleadoDto, RegistroEmpleadoDto } from '../dto/registro-empleado.dto';

@Injectable({ providedIn: 'root' })
export class EmpleadosHttpRepository extends EmpleadosRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);

  override getAll(): Observable<Empleado[]> {
    const endpoint = this.config.employees;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de listado de empleados antes de realizar esta solicitud.',
      );
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de listado de empleados.');
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de listado de empleados.');
    }

    return this.http
      .request<unknown>(method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(map(mapEmpleados));
  }

  override getById(id: number): Observable<Empleado> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador del empleado debe ser un entero positivo.');
    }

    const endpoint = this.config.employeeById;
    if (!endpoint || !isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de consulta de empleados antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de consulta de empleados.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de consulta de empleados.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error('Configura el marcador {id} en el endpoint de consulta de empleados.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });

    return this.http.request<unknown>(method, url).pipe(map(mapEmpleado));
  }

  override create(data: RegistroEmpleado): Observable<Empleado> {
    const endpoint = this.config.createEmployee;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'POST') {
      throw new Error('Configura el endpoint POST de creación de empleados.');
    }
    const body: RegistroEmpleadoDto = { ...data, roles: data.roles };
    return this.http.request<unknown>(endpoint.method, endpointUrl(this.config.baseUrl, endpoint), { body })
      .pipe(map(mapEmpleado));
  }

  override update(id: number, data: ActualizarEmpleado): Observable<Empleado> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('El identificador del empleado debe ser un entero positivo.');
    const endpoint = this.config.updateEmployee;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'PUT' || !endpoint.url.includes('{id}')) {
      throw new Error('Configura el endpoint PUT de actualización de empleados.');
    }
    const url = endpointUrl(this.config.baseUrl, { ...endpoint, url: endpoint.url.replace('{id}', encodeURIComponent(String(id))) });
    const body: ActualizarEmpleadoDto = { ...data, roles: data.roles };
    return this.http.request<unknown>(endpoint.method, url, { body }).pipe(map(mapEmpleado));
  }

  override delete(id: number): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('El identificador del empleado debe ser un entero positivo.');
    const endpoint = this.config.deleteEmployee;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'DELETE' || !endpoint.url.includes('{id}')) {
      throw new Error('Configura el endpoint DELETE de eliminación de empleados.');
    }
    const url = endpointUrl(this.config.baseUrl, { ...endpoint, url: endpoint.url.replace('{id}', encodeURIComponent(String(id))) });
    return this.http.request(endpoint.method, url, { responseType: 'text' }).pipe(map(() => undefined));
  }
}
