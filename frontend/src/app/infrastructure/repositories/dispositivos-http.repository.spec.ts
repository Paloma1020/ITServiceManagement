import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../http/api.config';
import { DispositivosHttpRepository } from './dispositivos-http.repository';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '/devices/mine', method: 'GET', responseKind: 'json' },
  employees: { url: '/empleado/listarempleados', method: 'GET', responseKind: 'json' },
  workOrders: { url: '[WORK_ORDERS_ENDPOINT]', method: null, responseKind: 'json' },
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
        numeroDispositivo: 'DV-15',
        tipo: 'Monitor',
        marca: 'Acme',
        modelo: 'M2',
        numSerie: 'SN-15',
        descripcion: 'Monitor de oficina',
        fechaRegistro: '2025-03-10',
        idCliente: 27,
        nombreCliente: 'Ana García',
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        numeroDispositivo: 'DV-15',
        tipo: 'Monitor',
        marca: 'Acme',
        modelo: 'M2',
        numSerie: 'SN-15',
        descripcion: 'Monitor de oficina',
        fechaRegistro: '2025-03-10',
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
