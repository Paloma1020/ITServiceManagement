import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Empleado } from '../../domain/entities/empleado';
import { EmpleadosRepository } from '../../domain/repositories/empleados.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapEmpleados } from '../mappers/empleado.mapper';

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
}
