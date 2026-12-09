import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Cliente } from '../../domain/entities/cliente';
import { ClientesRepository } from '../../domain/repositories/clientes.repository';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { mapCliente, mapClientes } from '../mappers/cliente.mapper';
import { ActualizarCliente, RegistroCliente } from '../../domain/models/registro-cliente.model';
import { RegistrarDispositivo } from '../../domain/models/registrar-dispositivo.model';
import { ActualizarClienteDto, RegistroClienteDto } from '../dto/registro-cliente.dto';
import { RegistrarDispositivoDto } from '../dto/registrar-dispositivo.dto';

@Injectable({ providedIn: 'root' })
export class ClientesHttpRepository extends ClientesRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);

  override getAll(): Observable<Cliente[]> {
    const endpoint = this.config.clients;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de listado de clientes antes de realizar esta solicitud.',
      );
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de listado de clientes.');
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de listado de clientes.');
    }

    return this.http
      .request<unknown>(method, endpointUrl(this.config.baseUrl, endpoint))
      .pipe(map(mapClientes));
  }

  override getById(id: number): Observable<Cliente> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error('El identificador del cliente debe ser un entero positivo.');
    }

    const endpoint = this.config.clientById;
    if (!endpoint || !isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error(
        'Configura el endpoint de consulta de clientes antes de realizar esta solicitud.',
      );
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error('Configura el formato JSON para el endpoint de consulta de clientes.');
    }
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP del endpoint de consulta de clientes.');
    }
    if (!endpoint.url.includes('{id}')) {
      throw new Error('Configura el marcador {id} en el endpoint de consulta de clientes.');
    }

    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{id}', encodeURIComponent(String(id))),
    });

    return this.http.request<unknown>(method, url).pipe(map(mapCliente));
  }

  override create(data: RegistroCliente): Observable<Cliente> {
    const endpoint = this.config.createClient;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'POST') {
      throw new Error('Configura el endpoint POST de creación de clientes.');
    }
    const body: RegistroClienteDto = { ...data };
    return this.http.request<unknown>(endpoint.method, endpointUrl(this.config.baseUrl, endpoint), { body })
      .pipe(map(mapCliente));
  }

  override update(id: number, data: ActualizarCliente): Observable<Cliente> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('El identificador del cliente debe ser un entero positivo.');
    const endpoint = this.config.updateClient;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'PUT' || !endpoint.url.includes('{id}')) {
      throw new Error('Configura el endpoint PUT de actualización de clientes.');
    }
    const url = endpointUrl(this.config.baseUrl, { ...endpoint, url: endpoint.url.replace('{id}', encodeURIComponent(String(id))) });
    const body: ActualizarClienteDto = { ...data };
    return this.http.request<unknown>(endpoint.method, url, { body }).pipe(map(mapCliente));
  }

  override delete(id: number): Observable<void> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('El identificador del cliente debe ser un entero positivo.');
    const endpoint = this.config.deleteClient;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'DELETE' || !endpoint.url.includes('{id}')) {
      throw new Error('Configura el endpoint DELETE de eliminación de clientes.');
    }
    const url = endpointUrl(this.config.baseUrl, { ...endpoint, url: endpoint.url.replace('{id}', encodeURIComponent(String(id))) });
    return this.http.request(endpoint.method, url, { responseType: 'text' }).pipe(map(() => undefined));
  }

  override registerDevice(idCliente: number, device: RegistrarDispositivo): Observable<void> {
    if (!Number.isSafeInteger(idCliente) || idCliente <= 0) throw new Error('El identificador del cliente debe ser un entero positivo.');
    const endpoint = this.config.registerClientDevice;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'POST' || !endpoint.url.includes('{idCliente}')) {
      throw new Error('Configura el endpoint POST para registrar dispositivos de clientes.');
    }
    const url = endpointUrl(this.config.baseUrl, { ...endpoint, url: endpoint.url.replace('{idCliente}', encodeURIComponent(String(idCliente))) });
    const body: RegistrarDispositivoDto = { ...device };
    return this.http.request(endpoint.method, url, { body, responseType: 'text' }).pipe(map(() => undefined));
  }

  override deleteDevice(idCliente: number, idDispositivo: number): Observable<void> {
    if (!Number.isSafeInteger(idCliente) || idCliente <= 0 || !Number.isSafeInteger(idDispositivo) || idDispositivo <= 0) {
      throw new Error('Los identificadores de cliente y dispositivo deben ser enteros positivos.');
    }
    const endpoint = this.config.deleteClientDevice;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint) || endpoint.method !== 'DELETE' ||
      !endpoint.url.includes('{idCliente}') || !endpoint.url.includes('{idDispositivo}')) {
      throw new Error('Configura el endpoint DELETE de dispositivos de clientes.');
    }
    const url = endpointUrl(this.config.baseUrl, {
      ...endpoint,
      url: endpoint.url.replace('{idCliente}', encodeURIComponent(String(idCliente))).replace('{idDispositivo}', encodeURIComponent(String(idDispositivo))),
    });
    return this.http.request(endpoint.method, url, { responseType: 'text' }).pipe(map(() => undefined));
  }
}
