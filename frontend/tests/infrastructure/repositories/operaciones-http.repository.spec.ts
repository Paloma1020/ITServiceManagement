import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { Estado } from '../../../src/app/domain/enums/estado';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import { OperacionesHttpRepository } from '../../../src/app/infrastructure/repositories/operaciones-http.repository';
import { SessionService } from '../../../src/app/core/auth/services/session.service';
import { UserRole } from '../../../src/app/domain/enums/user-role';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '/dispositivo/misdispositivos', method: 'GET', responseKind: 'json' },
  employees: { url: '/empleado/listarempleados', method: 'GET', responseKind: 'json' },
  operationById: { url: '/veroperacion/{id}', method: 'GET', responseKind: 'json' },
  operations: { url: '/operacion/listaroperaciones', method: 'GET', responseKind: 'json' },
  employeeOperations: { url: '/operacion/mis-operaciones', method: 'GET', responseKind: 'json' },
  updateOperation: {
    url: '/operacion/actualizaroperacion/{id}',
    method: 'PUT',
    responseKind: 'text',
  },
  updateOperationState: {
    url: '/operacion/{id}/estado',
    method: 'PATCH',
    responseKind: 'text',
  },
  updateDevice: { url: '[UPDATE_DEVICE_ENDPOINT]', method: null, responseKind: 'text' },
  workOrders: { url: '/ordenTrabajo/listarordentrabajo', method: 'GET', responseKind: 'json' },
  workOrderById: {
    url: '/ordenTrabajo/verordentrabajo/{id}',
    method: 'GET',
    responseKind: 'json',
  },
  createWorkOrder: {
    url: '/ordenTrabajo/crearordentrabajo',
    method: 'POST',
    responseKind: 'json',
  },
  updateWorkOrder: { url: '/ordenTrabajo/{id}', method: 'PUT', responseKind: 'json' },
  updateWorkOrderState: {
    url: '/ordenTrabajo/{id}/estado',
    method: 'PATCH',
    responseKind: 'text',
  },
  logout: { url: '[LOGOUT_ENDPOINT]', method: null },
  currentUser: { url: '/perfil/actual', method: 'GET', responseKind: 'json' },
};

describe('OperacionesHttpRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SessionService,
        { provide: API_CONFIG, useValue: apiConfig },
      ],
    });
  });

  it('gets and maps an operation by its numeric ID', async () => {
    const repository = TestBed.inject(OperacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getById(19));

    const request = http.expectOne('http://localhost:8080/veroperacion/19');
    expect(request.request.method).toBe('GET');
    request.flush({
      idOperacion: 19,
      numeroOperacion: 'OP-19',
      descripcion: 'Revisión',
      dateCreation: '2025-11-20T14:30:00Z',
      dateUpdate: '2025-11-21T16:45:00Z',
      empleadoId: 6,
      numeroEmpleado: 'EMP-6',
      nombreEmpleado: 'Luis Pérez',
      estado: 'PENDIENTE',
      ordenTrabajoId: 42,
      numeroOrden: 'OT-42',
    });

    await expect(result).resolves.toEqual({
      id: 19,
      numeroOperacion: 'OP-19',
      descripcion: 'Revisión',
      dateCreation: '2025-11-20T14:30:00Z',
      dateUpdate: '2025-11-21T16:45:00Z',
      empleadoId: 6,
      numeroEmpleado: 'EMP-6',
      nombreEmpleado: 'Luis Pérez',
      estado: 'PENDIENTE',
      ordenTrabajoId: 42,
      numeroOrden: 'OT-42',
    });
    http.verify();
  });

  it('rejects invalid IDs before making a request', () => {
    const repository = TestBed.inject(OperacionesHttpRepository);

    expect(() => repository.getById(0)).toThrow(
      'El identificador de la operación debe ser un entero positivo.',
    );
  });

  it('uses listaroperaciones for ADMIN', async () => {
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
    const repository = TestBed.inject(OperacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = http.expectOne('http://localhost:8080/operacion/listaroperaciones');
    expect(request.request.method).toBe('GET');
    request.flush([]);

    await expect(result).resolves.toEqual([]);
    http.verify();
  });

  it('uses mis-operaciones for EMPLOYEE', async () => {
    TestBed.inject(SessionService).setRole(UserRole.EMPLOYEE);
    const repository = TestBed.inject(OperacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = http.expectOne('http://localhost:8080/operacion/mis-operaciones');
    expect(request.request.method).toBe('GET');
    request.flush([]);

    await expect(result).resolves.toEqual([]);
    http.verify();
  });

  it('updates operation fields using the configured PUT endpoint', async () => {
    const repository = TestBed.inject(OperacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(
      repository.update(19, {
        descripcion: 'Revisión completada',
        empleadoId: 7,
        estado: Estado.EN_PROCESO,
      }),
    );

    const request = http.expectOne('http://localhost:8080/operacion/actualizaroperacion/19');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      descripcion: 'Revisión completada',
      empleadoId: 7,
      estado: Estado.EN_PROCESO,
    });
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('updates operation state using the configured PATCH endpoint', async () => {
    const repository = TestBed.inject(OperacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(
      repository.updateState(19, { estado: Estado.FINALIZADA }),
    );

    const request = http.expectOne('http://localhost:8080/operacion/19/estado');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ estado: Estado.FINALIZADA });
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });
});
