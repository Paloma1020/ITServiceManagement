import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import { ClientesHttpRepository } from '../../../src/app/infrastructure/repositories/clientes-http.repository';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/clientes', method: 'GET', responseKind: 'json' },
  clientById: { url: '/vercliente/{id}', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
  employees: { url: '[EMPLOYEES_ENDPOINT]', method: null, responseKind: 'json' },
  updateDevice: { url: '[UPDATE_DEVICE_ENDPOINT]', method: null, responseKind: 'text' },
  workOrders: { url: '[WORK_ORDERS_ENDPOINT]', method: null, responseKind: 'json' },
  workOrderById: { url: '[WORK_ORDER_BY_ID_ENDPOINT]', method: null, responseKind: 'json' },
  createWorkOrder: { url: '[CREATE_WORK_ORDER_ENDPOINT]', method: null, responseKind: 'json' },
  updateWorkOrder: { url: '[UPDATE_WORK_ORDER_ENDPOINT]', method: null, responseKind: 'json' },
  updateWorkOrderState: {
    url: '[UPDATE_WORK_ORDER_STATE_ENDPOINT]',
    method: null,
    responseKind: 'text',
  },
  logout: { url: '[LOGOUT_ENDPOINT]', method: null },
  currentUser: { url: '[CURRENT_USER_ENDPOINT]', method: null },
};

describe('ClientesHttpRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: apiConfig },
      ],
    });
  });

  it('loads and maps a list of clients from the configured endpoint', async () => {
    const repository = TestBed.inject(ClientesHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = httpTesting.expectOne('http://localhost:8080/clientes');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 7,
        numeroCliente: 'CL-7',
        nombre: 'Ana',
        apellidos: 'Pérez',
        email: 'ana@example.com',
        fechaNacimiento: '1990-04-12',
        telefono: '5551234',
        telefonoEmpresa: '5557890',
        direccion: 'Calle Mayor 1',
        dispositivos: [
          {
            id: 31,
            numeroDispositivo: 'DV-31',
            tipo: 'Monitor',
            fechaRegistro: '2025-01-03',
            marca: 'Bitcare',
          },
        ],
      },
      {
        numeroCliente: 'CL-3',
        nombre: 'Pepe',
        apellidos: 'Ruiz',
        fechaNacimiento: '2001-10-01',
        telefono: '612345678',
        telefonoEmpresa: null,
        direccion: 'Calle Ruiz 24',
        dispositivos: [],
      },
    ]);

    await expect(result).resolves.toMatchObject([
      {
        id: 7,
        numeroCliente: 'CL-7',
        nombre: 'Ana',
        apellidos: 'Pérez',
        email: 'ana@example.com',
        telefono: '5551234',
        telefonoEmpresa: '5557890',
        direccion: 'Calle Mayor 1',
        fechaNacimiento: '1990-04-12',
        dispositivos: [
          {
            id: 31,
            numeroDispositivo: 'DV-31',
            tipo: 'Monitor',
            fechaRegistro: '2025-01-03',
            marca: 'Bitcare',
          },
        ],
      },
      {
        numeroCliente: 'CL-3',
        nombre: 'Pepe',
        apellidos: 'Ruiz',
        fechaNacimiento: '2001-10-01',
        telefono: '612345678',
        direccion: 'Calle Ruiz 24',
        dispositivos: [],
      },
    ]);
    httpTesting.verify();
  });

  it('rejects clients that do not match the backend DTO format', async () => {
    const repository = TestBed.inject(ClientesHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    httpTesting.expectOne('http://localhost:8080/clientes').flush([
      {
        numeroCliente: 'CL-7',
        nombre: 'Ana',
        apellidos: 'Pérez',
        fechaNacimiento: '1990-02-30',
        dispositivos: [],
      },
    ]);

    await expect(result).rejects.toThrow(
      'La fecha de nacimiento del cliente CL-7 no es válida.',
    );
  });

  it('loads one client from the endpoint using its numeric ID', async () => {
    const repository = TestBed.inject(ClientesHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getById(7));

    const request = httpTesting.expectOne('http://localhost:8080/vercliente/7');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 7,
      numeroCliente: 'CL-7',
      nombre: 'Ana',
      apellidos: 'Pérez',
      fechaNacimiento: '1990-04-12',
      dispositivos: [],
    });

    await expect(result).resolves.toMatchObject({ id: 7, numeroCliente: 'CL-7', nombre: 'Ana' });
    httpTesting.verify();
  });

  it('rejects a response that is not a list', async () => {
    const repository = TestBed.inject(ClientesHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    httpTesting.expectOne('http://localhost:8080/clientes').flush({ content: [] });

    await expect(result).rejects.toThrow('La respuesta del listado de clientes debe ser una lista.');
  });

  it('fails explicitly when the endpoint has not been configured', () => {
    TestBed.overrideProvider(API_CONFIG, {
      useValue: { ...apiConfig, clients: { url: '[CLIENTS_ENDPOINT]', method: null } },
    });
    const repository = TestBed.inject(ClientesHttpRepository);

    expect(() => repository.getAll()).toThrow(
      'Configura el endpoint de listado de clientes antes de realizar esta solicitud.',
    );
  });
});
