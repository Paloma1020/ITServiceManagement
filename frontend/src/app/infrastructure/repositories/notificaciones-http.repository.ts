import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Notificacion } from '../../domain/entities/notificacion';
import { NotificacionesRepository } from '../../domain/repositories/notificaciones.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapNotificaciones } from '../mappers/notificacion.mapper';

@Injectable({ providedIn: 'root' })
export class NotificacionesHttpRepository extends NotificacionesRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);

  override getForCurrentClient(): Observable<Notificacion[]> {
    const endpoint = this.config.clientNotifications;
    if (
      !endpoint ||
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'GET' ||
      endpoint.responseKind !== 'json'
    ) {
      throw new Error('Configura el endpoint GET JSON de notificaciones del cliente.');
    }

    return this.http
      .request<unknown>(endpoint.method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(map(mapNotificaciones));
  }

  override delete(id: number): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador de la notificación debe ser un entero positivo.');
    }

    const endpoint = this.config.deleteNotification;
    if (
      !endpoint ||
      !isEndpointConfigured(this.config.baseUrl, endpoint) ||
      endpoint.method !== 'DELETE' ||
      endpoint.responseKind !== 'text' ||
      !endpoint.url.includes('{idNotificacion}')
    ) {
      throw new Error('Configura el endpoint DELETE de notificaciones.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{idNotificacion}', encodeURIComponent(String(id))),
    });

    return this.http
      .request(endpoint.method, url, { responseType: 'text' })
      .pipe(map(() => undefined));
  }
}
