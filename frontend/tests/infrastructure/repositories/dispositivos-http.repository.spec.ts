import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import { DispositivosHttpRepository } from '../../../src/app/infrastructure/repositories/dispositivos-http.repository';
import { Estado } from '../../../src/app/domain/enums/estado';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '/devices/mine', method: 'GET', responseKind: 'json' },
  employees: { url: '/empleado/listarempleados', method: 'GET', responseKind: 'json' },
  updateDevice: {
    url: '/dispositivo/actualizardispositivo/{id}',
    method: 'PUT',
    responseKind: 'text',
  },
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
  currentUser: { url: '/perfil/actual', method: 'GET', responseKind: 'json' },
};

describe('DispositivosHttpRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: apiConfig },
      ],
    });
  });

  it('loads client devices and maps the detail DTO', async () => {
    const repository = TestBed.inject(DispositivosHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAssignedToCurrentClient());

    const request = http.expectOne('http://localhost:8080/devices/mine');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 15,
        numeroDispositivo: 'DV-15',
        tipo: 'Monitor',
        marca: 'Acme',
        modelo: 'M2',
        numSerie: 'SN-15',
        descripcion: 'Monitor de oficina',
        fechaRegistro: '2025-03-10',
        estado: 'PENDIENTE',
        idCliente: 27,
        nombreCliente: 'Ana García',
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        id: 15,
        numeroDispositivo: 'DV-15',
        tipo: 'Monitor',
        marca: 'Acme',
        modelo: 'M2',
        numSerie: 'SN-15',
        descripcion: 'Monitor de oficina',
        fechaRegistro: '2025-03-10',
        estado: 'PENDIENTE',
        idCliente: 27,
        nombreCliente: 'Ana García',
      },
    ]);
    http.verify();
  });

  it('rejects invalid detail data and invalid LocalDate values', async () => {
    const repository = TestBed.inject(DispositivosHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAssignedToCurrentClient());

    http.expectOne('http://localhost:8080/devices/mine').flush([
      {
        numeroDispositivo: 'DV-15',
        tipo: 'Monitor',
        fechaRegistro: '2025-02-30',
        idCliente: 27,
        nombreCliente: 'Ana García',
      },
    ]);

    await expect(result).rejects.toThrow(
      'La fecha de registro del dispositivo DV-15 no es válida.',
    );
  });

  it('updates a device using its numeric ID and configured PUT endpoint', async () => {
    const repository = TestBed.inject(DispositivosHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const device = {
      tipo: 'Monitor',
      marca: 'Acme',
      modelo: 'M3',
      numSerie: 'SN-15',
      descripcion: 'Monitor actualizado',
      estado: Estado.EN_PROCESO,
    };
    const result = firstValueFrom(repository.update(15, device));

    const request = http.expectOne('http://localhost:8080/dispositivo/actualizardispositivo/15');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(device);
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('fails explicitly until the client devices endpoint is configured', () => {
    TestBed.overrideProvider(API_CONFIG, {
      useValue: {
        ...apiConfig,
        clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
      },
    });
    const repository = TestBed.inject(DispositivosHttpRepository);

    expect(() => repository.getAssignedToCurrentClient()).toThrow(
      'Configura el endpoint de dispositivos del cliente antes de solicitar datos.',
    );
  });
});
