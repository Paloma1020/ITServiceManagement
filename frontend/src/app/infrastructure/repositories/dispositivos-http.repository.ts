import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DispositivoDetalle } from '../../domain/entities/dispositivo-detalle';
import { ActualizarDispositivo } from '../../domain/models/actualizar-dispositivo.model';
import { DispositivosRepository } from '../../domain/repositories/dispositivos.repository';
import { ActualizarDispositivoDto } from '../dto/actualizar-dispositivo.dto';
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

  override getAll(): Observable<DispositivoDetalle[]> {
    const endpoint = this.config.devices;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'GET') {
      throw new Error('Configura el endpoint de listado de dispositivos.');
    }
    return this.http.request<unknown>(endpoint.method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(map(mapDispositivosDetalle));
  }

  override getById(id: number): Observable<DispositivoDetalle> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('El identificador del dispositivo debe ser un entero positivo.');
    const endpoint = this.config.deviceById;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'GET' || !endpoint.url.includes('{id}')) {
      throw new Error('Configura el endpoint de consulta de dispositivos.');
    }
    const url = endpointUrl(this.config.baseUrl, { ...endpoint, url: endpoint.url.replace('{id}', encodeURIComponent(String(id))) });
    return this.http.request<unknown>(endpoint.method, url).pipe(map((response) => {
      const list = mapDispositivosDetalle([response]);
      if (!list[0]) throw new Error('La respuesta del detalle del dispositivo está vacía.');
      return list[0];
    }));
  }

  override update(id: number, device: ActualizarDispositivo): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador del dispositivo debe ser un entero positivo.');
    }

    const endpoint = this.config.updateDevice;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error('Configura el endpoint de actualización del dispositivo.');
    }
    if (endpoint.responseKind !== 'text') {
      throw new Error('Configura la respuesta de texto para la actualización del dispositivo.');
    }
    if (endpoint.method !== 'PUT') {
      throw new Error('Configura el método PUT para actualizar el dispositivo.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error('Configura el marcador {id} en el endpoint de actualización del dispositivo.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });
    const body: ActualizarDispositivoDto = {
      tipo: device.tipo,
      marca: device.marca,
      modelo: device.modelo,
      numSerie: device.numSerie,
      descripcion: device.descripcion,
      ...(device.estado != null ? { estado: device.estado } : {}),
    };

    return this.http
      .request(endpoint.method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }
}
