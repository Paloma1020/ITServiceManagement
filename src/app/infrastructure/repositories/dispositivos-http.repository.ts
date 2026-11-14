import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DispositivoDetalle } from '../../domain/entities/dispositivo-detalle';
import { DispositivosRepository } from '../../domain/repositories/dispositivos.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapDispositivosDetalle } from '../mappers/dispositivo.mapper';

@Injectable({ providedIn: 'root' })
export class DispositivosHttpRepository extends DispositivosRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);

  override getAssignedToCurrentClient(): Observable<DispositivoDetalle[]> {
    const endpoint = this.config.clientDevices;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error('Configura el endpoint de dispositivos del cliente antes de solicitar datos.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de dispositivos del cliente.');
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de dispositivos del cliente.');
    }

    return this.http
      .request<unknown>(method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(map(mapDispositivosDetalle));
  }
}
