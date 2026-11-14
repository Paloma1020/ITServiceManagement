import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../http/api.config';
import { OrdenesTrabajoHttpRepository } from './ordenes-trabajo-http.repository';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
  employees: { url: '/empleado/listaempleados', method: 'GET', responseKind: 'json' },
  workOrders: { url: '/work-orders', method: 'GET', responseKind: 'json' },
  logout: { url: '[LOGOUT_ENDPOINT]', method: null },
  currentUser: { url: '/perfil/actual', method: 'GET', responseKind: 'json' },
};

describe('OrdenesTrabajoHttpRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: apiConfig },
      ],
    });
  });

  it('loads orders and maps the order, assigned employee, device and operations', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = http.expectOne('http://localhost:8080/work-orders');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        numeroOrden: 'OT-42',
        descripcion: 'Mantenimiento anual',
        fechaEntrega: '2026-12-01',
        estado: 'EN_PROCESO',
        numeroCliente: 'CL-17',
        nombreCliente: 'Ana García',
        numeroEmpleado: 'EMP-6',
        nombreEmpleado: 'Luis Pérez',
        dispositivo: {
          numeroDispositivo: 'DV-5',
          tipo: 'Monitor',
          marca: 'Acme',
          modelo: 'M1',
          numSerie: 'SN-1',
          descripcion: 'Monitor principal',
          fechaRegistro: '2025-03-10',
        },
        operaciones: [
          {
            numeroOperacion: 'OP-9',
            descripcion: 'Revisión inicial',
            empleadoId: 6,
            numeroEmpleado: 'EMP-6',
            nombreEmpleado: 'Luis Pérez',
            estado: 'PENDIENTE',
            ordenTrabajoId: 42,
            numeroOrden: 'OT-42',
          },
        ],
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        numeroOrden: 'OT-42',
        descripcion: 'Mantenimiento anual',
        fechaEntrega: '2026-12-01',
        estado: 'EN_PROCESO',
        numeroCliente: 'CL-17',
        nombreCliente: 'Ana García',
        numeroEmpleado: 'EMP-6',
        nombreEmpleado: 'Luis Pérez',
        dispositivo: {
          numeroDispositivo: 'DV-5',
          tipo: 'Monitor',
          marca: 'Acme',
          modelo: 'M1',
          numSerie: 'SN-1',
          descripcion: 'Monitor principal',
          fechaRegistro: '2025-03-10',
        },
        operaciones: [
          {
            numeroOperacion: 'OP-9',
            descripcion: 'Revisión inicial',
            empleadoId: 6,
            numeroEmpleado: 'EMP-6',
            nombreEmpleado: 'Luis Pérez',
            estado: 'PENDIENTE',
            ordenTrabajoId: 42,
            numeroOrden: 'OT-42',
          },
        ],
      },
    ]);
    http.verify();
  });

  it('rejects an unrecognized state in an operation', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    http.expectOne('http://localhost:8080/work-orders').flush([
      {
        numeroOrden: 'OT-42',
        descripcion: 'Mantenimiento anual',
        fechaEntrega: '2026-02-28',
        estado: 'EN_PROCESO',
        numeroCliente: 'CL-17',
        nombreCliente: 'Ana García',
        numeroEmpleado: 'EMP-6',
        nombreEmpleado: 'Luis Pérez',
        dispositivo: {
          numeroDispositivo: 'DV-5',
          tipo: 'Monitor',
          fechaRegistro: '2025-03-10',
        },
        operaciones: [
          {
            numeroOperacion: 'OP-9',
            descripcion: 'Revisión inicial',
            empleadoId: 6,
            numeroEmpleado: 'EMP-6',
            nombreEmpleado: 'Luis Pérez',
            estado: 'UNKNOWN',
            ordenTrabajoId: 42,
            numeroOrden: 'OT-42',
          },
        ],
      },
    ]);

    await expect(result).rejects.toThrow('Estado no reconocido: UNKNOWN');
  });

  it('fails explicitly until the orders endpoint is configured', () => {
    TestBed.overrideProvider(API_CONFIG, {
      useValue: {
        ...apiConfig,
        workOrders: { url: '[WORK_ORDERS_ENDPOINT]', method: null, responseKind: 'json' },
      },
    });
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);

    expect(() => repository.getAll()).toThrow(
      'Configura el endpoint de listado de órdenes de trabajo antes de realizar esta solicitud.',
    );
  });
});
