import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { Estado } from '../../../src/app/domain/enums/estado';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import { OrdenesTrabajoHttpRepository } from '../../../src/app/infrastructure/repositories/ordenes-trabajo-http.repository';
import { SessionService } from '../../../src/app/core/auth/services/session.service';
import { UserRole } from '../../../src/app/domain/enums/user-role';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  changePassword: { url: '/cambiarpassword/{id}', method: 'PUT', responseKind: 'text' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientById: { url: '/cliente/vercliente/{id}', method: 'GET', responseKind: 'json' },
  createClient: { url: '/cliente/registrarcliente', method: 'POST', responseKind: 'json' },
  updateClient: { url: '/cliente/actualizarcliente/{id}', method: 'PUT', responseKind: 'json' },
  deleteClient: { url: '/cliente/eliminarcliente/{id}', method: 'DELETE', responseKind: 'text' },
  registerClientDevice: { url: '/cliente/registrardispositivo/{idCliente}/dispositivo', method: 'POST', responseKind: 'text' },
  deleteClientDevice: { url: '/cliente/eliminardispositivo/{idCliente}/dispositivo/{idDispositivo}', method: 'DELETE', responseKind: 'text' },
  clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
  employees: { url: '/empleado/listaempleados', method: 'GET', responseKind: 'json' },
  employeeById: { url: '/empleado/verempleado/{id}', method: 'GET', responseKind: 'json' },
  createEmployee: { url: '/empleado/registarempleado', method: 'POST', responseKind: 'json' },
  updateEmployee: { url: '/empleado/actualizarempleado/{id}', method: 'PUT', responseKind: 'json' },
  deleteEmployee: { url: '/empleado/eliminarempleado/{id}', method: 'DELETE', responseKind: 'text' },
  devices: { url: '/dispositivo/listardispositivos', method: 'GET', responseKind: 'json' },
  deviceById: { url: '/dispositivo/verdispositivo/{id}', method: 'GET', responseKind: 'json' },
  operations: { url: '/operacion/listaroperaciones', method: 'GET', responseKind: 'json' },
  employeeOperations: { url: '/operacion/mis-operaciones', method: 'GET', responseKind: 'json' },
  operationById: { url: '/operacion/veroperacion/{id}', method: 'GET', responseKind: 'json' },
  updateOperation: {
    url: '/operacion/actualizaroperacion/{id}',
    method: 'PUT',
    responseKind: 'text',
  },
  registerOperation: { url: '/ordenTrabajo/registraroperacion/{idOrdenTrabajo}/operacion', method: 'POST', responseKind: 'text' },
  deleteOperation: { url: '/ordenTrabajo/{idOrdenTrabajo}/operacion/{idOperacion}', method: 'DELETE', responseKind: 'text' },
  updateDevice: { url: '[UPDATE_DEVICE_ENDPOINT]', method: null, responseKind: 'text' },
  workOrders: { url: '/ordenTrabajo/listarordentrabajo', method: 'GET', responseKind: 'json' },
  employeeWorkOrders: {
    url: '/ordenTrabajo/mis-ordenestrabajo',
    method: 'GET',
    responseKind: 'json',
  },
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
  deleteWorkOrder: { url: '/ordenTrabajo/eliminarorden/{id}', method: 'DELETE', responseKind: 'text' },
  logout: { url: '[LOGOUT_ENDPOINT]', method: null },
  currentUser: { url: '/perfil/actual', method: 'GET', responseKind: 'json' },
};

describe('OrdenesTrabajoHttpRepository', () => {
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

  it('uses listarordentrabajo for ADMIN', async () => {
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = http.expectOne(
      'http://localhost:8080/ordenTrabajo/listarordentrabajo',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);

    await expect(result).resolves.toEqual([]);
    http.verify();
  });

  it('uses mis-ordenestrabajo for EMPLOYEE', async () => {
    TestBed.inject(SessionService).setRole(UserRole.EMPLOYEE);
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = http.expectOne(
      'http://localhost:8080/ordenTrabajo/mis-ordenestrabajo',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);

    await expect(result).resolves.toEqual([]);
    http.verify();
  });

  it('loads orders and maps the order, assigned employee, device and operations', async () => {
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = http.expectOne(
      'http://localhost:8080/ordenTrabajo/listarordentrabajo',
    );
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 42,
        numeroOrden: 'OT-42',
        descripcion: 'Mantenimiento anual',
        fechaEntrega: '2026-12-01',
        dateCreation: '2025-11-20T14:30:00Z',
        dateUpdate: '2025-11-21T16:45:00Z',
        estado: 'EN_PROCESO',
        numeroCliente: 'CL-17',
        nombreCliente: 'Ana García',
        numeroEmpleado: 'EMP-6',
        nombreEmpleado: 'Luis Pérez',
        dispositivo: {
          id: 55,
          numeroDispositivo: 'DV-5',
          tipo: 'Monitor',
          marca: 'Acme',
          modelo: 'M1',
          numSerie: 'SN-1',
          descripcion: 'Monitor principal',
          fechaRegistro: '2025-03-10',
          estado: 'REPARADO',
        },
        operaciones: [
          {
            numeroOperacion: 'OP-9',
            descripcion: 'Revisión inicial',
            dateCreation: '2025-11-19T10:00:00Z',
            dateUpdate: '2025-11-20T11:15:00Z',
            empleadoId: 6,
            numeroEmpleado: 'EMP-6',
            nombreEmpleado: 'Luis Pérez',
            estado: Estado.PENDIENTE,
            ordenTrabajoId: 42,
            numeroOrden: 'OT-42',
          },
        ],
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        id: 42,
        numeroOrden: 'OT-42',
        descripcion: 'Mantenimiento anual',
        fechaEntrega: '2026-12-01',
        dateCreation: '2025-11-20T14:30:00Z',
        dateUpdate: '2025-11-21T16:45:00Z',
        estado: Estado.EN_PROCESO,
        numeroCliente: 'CL-17',
        nombreCliente: 'Ana García',
        numeroEmpleado: 'EMP-6',
        nombreEmpleado: 'Luis Pérez',
        dispositivo: {
          id: 55,
          numeroDispositivo: 'DV-5',
          tipo: 'Monitor',
          marca: 'Acme',
          modelo: 'M1',
          numSerie: 'SN-1',
          descripcion: 'Monitor principal',
          fechaRegistro: '2025-03-10',
          estado: Estado.REPARADO,
        },
        operaciones: [
          {
            numeroOperacion: 'OP-9',
            descripcion: 'Revisión inicial',
            dateCreation: '2025-11-19T10:00:00Z',
            dateUpdate: '2025-11-20T11:15:00Z',
            empleadoId: 6,
            numeroEmpleado: 'EMP-6',
            nombreEmpleado: 'Luis Pérez',
            estado: Estado.PENDIENTE,
            ordenTrabajoId: 42,
            numeroOrden: 'OT-42',
          },
        ],
      },
    ]);
    http.verify();
  });

  it('gets an order by numeric ID using the configured detail endpoint', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getById(42));

    const request = http.expectOne('http://localhost:8080/ordenTrabajo/verordentrabajo/42');
    expect(request.request.method).toBe('GET');
    request.flush({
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
        fechaRegistro: '2025-03-10',
      },
      operaciones: [],
    });

    await expect(result).resolves.toMatchObject({ id: 42, numeroOrden: 'OT-42' });
    http.verify();
  });

  it('rejects invalid IDs before making a detail request', () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);

    expect(() => repository.getById(0)).toThrow(
      'El identificador de la orden de trabajo debe ser un entero positivo.',
    );
  });

  it('creates an order using the configured POST endpoint and maps the response', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const order = {
      descripcion: 'Revisión anual',
      fechaEntrega: '2026-12-01',
      estado: Estado.PENDIENTE,
      clienteId: 3,
      dispositivoId: 2,
      empleadoId: 1,
    };
    const result = firstValueFrom(repository.create(order));
    const request = http.expectOne('http://localhost:8080/ordenTrabajo/crearordentrabajo');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(order);
    request.flush({
      id: 43,
      numeroOrden: 'OT-43',
      descripcion: order.descripcion,
      fechaEntrega: order.fechaEntrega,
      estado: order.estado,
      numeroCliente: 'CL-17',
      nombreCliente: 'Ana García',
      numeroEmpleado: 'EMP-6',
      nombreEmpleado: 'Luis Pérez',
      dispositivo: {
        id: 2,
        numeroDispositivo: 'DV-5',
        tipo: 'Monitor',
        fechaRegistro: '2025-03-10',
      },
      operaciones: [],
    });

    await expect(result).resolves.toMatchObject({ id: 43, numeroOrden: 'OT-43' });
    http.verify();
  });

  it('updates an order by its numeric ID using the configured PUT endpoint', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const order = {
      descripcion: 'Revisión completada',
      fechaEntrega: '2026-12-10',
      idEmpleado: 6,
    };
    const result = firstValueFrom(repository.update(42, order));
    const request = http.expectOne('http://localhost:8080/ordenTrabajo/42');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(order);
    request.flush({
      id: 42,
      numeroOrden: 'OT-42',
      descripcion: order.descripcion,
      fechaEntrega: order.fechaEntrega,
      estado: Estado.EN_PROCESO,
      numeroCliente: 'CL-17',
      nombreCliente: 'Ana García',
      idEmpleado: order.idEmpleado,
      numeroEmpleado: 'EMP-6',
      nombreEmpleado: 'Luis Pérez',
      dispositivo: {
        numeroDispositivo: 'DV-5',
        tipo: 'Monitor',
        fechaRegistro: '2025-03-10',
      },
      operaciones: [],
    });

    await expect(result).resolves.toMatchObject({
      id: 42,
      descripcion: order.descripcion,
      idEmpleado: order.idEmpleado,
    });
    http.verify();
  });

  it('updates only the order state through the configured PATCH endpoint', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(
      repository.updateState(42, { estado: Estado.EN_PROCESO }),
    );

    const request = http.expectOne('http://localhost:8080/ordenTrabajo/42/estado');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ estado: Estado.EN_PROCESO });
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('deletes an order by numeric ID through the configured DELETE endpoint', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.delete(42));

    const request = http.expectOne('http://localhost:8080/ordenTrabajo/eliminarorden/42');
    expect(request.request.method).toBe('DELETE');
    request.flush('', { status: 204, statusText: 'No Content' });

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('registers an operation through the exact POST endpoint', async () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(
      repository.registerOperation(42, {
        descripcion: 'Revisión del disco',
        empleadoId: 6,
        estado: Estado.PENDIENTE,
      }),
    );

    const request = http.expectOne(
      'http://localhost:8080/ordenTrabajo/registraroperacion/42/operacion',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      descripcion: 'Revisión del disco',
      empleadoId: 6,
      estado: Estado.PENDIENTE,
    });
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('rejects invalid backend IDs before making an update request', () => {
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);

    expect(
      () =>
        repository.update(0, {
          descripcion: 'Descripción',
          fechaEntrega: '2026-12-10',
          idEmpleado: 6,
        }),
    ).toThrow(
      'El identificador de la orden de trabajo debe ser un entero positivo.',
    );
  });

  it('rejects an unrecognized state in an operation', async () => {
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
    const repository = TestBed.inject(OrdenesTrabajoHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    http.expectOne('http://localhost:8080/ordenTrabajo/listarordentrabajo').flush([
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
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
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
