import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { UserRole } from '../../../src/app/domain/enums/user-role';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import { EmpleadosHttpRepository } from '../../../src/app/infrastructure/repositories/empleados-http.repository';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientById: { url: '/vercliente/{id}', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
  employees: { url: '/empleado/listaempleados', method: 'GET', responseKind: 'json' },
  employeeById: { url: '/verempleado/{id}', method: 'GET', responseKind: 'json' },
  updateEmployee: {
    url: '/empleado/actualizarempleado/{id}',
    method: 'PUT',
    responseKind: 'json',
  },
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

describe('EmpleadosHttpRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: apiConfig },
      ],
    });
  });

  it('loads employee details, handles nullable fields and maps operations', async () => {
    const repository = TestBed.inject(EmpleadosHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    const request = httpTesting.expectOne('http://localhost:8080/empleado/listaempleados');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        numeroEmpleado: 'EMP-12',
        email: 'carlos@example.com',
        nombre: 'Carlos',
        apellidos: 'García López',
        telefono: '612345678',
        especialidad: 'Fisioterapia',
        departamento: 'Atención',
        roles: 'EMPLOYEE',
        operacion: [
          {
            idOperacion: 19,
            numeroOperacion: 'OP-1',
            descripcion: 'Revisión',
            empleadoId: 12,
            numeroEmpleado: 'EMP-12',
            nombreEmpleado: 'Carlos',
            estado: 'PENDIENTE',
            ordenTrabajoId: 72,
            numeroOrden: 'OT-72',
          },
        ],
      },
      {
        id: 13,
        numeroEmpleado: 'EMP-13',
        email: 'pepe@example.com',
        nombre: 'Pepe',
        apellidos: 'Ruiz',
        telefono: null,
        especialidad: null,
        departamento: null,
        roles: 'EMPLOYEE',
        operacion: [],
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        id: 12,
        numeroEmpleado: 'EMP-12',
        email: 'carlos@example.com',
        nombre: 'Carlos',
        apellidos: 'García López',
        telefono: '612345678',
        especialidad: 'Fisioterapia',
        departamento: 'Atención',
        roles: 'EMPLOYEE',
        operacion: [
          {
            id: 19,
            numeroOperacion: 'OP-1',
            descripcion: 'Revisión',
            empleadoId: 12,
            numeroEmpleado: 'EMP-12',
            nombreEmpleado: 'Carlos',
            estado: 'PENDIENTE',
            ordenTrabajoId: 72,
            numeroOrden: 'OT-72',
          },
        ],
      },
      {
        id: 13,
        numeroEmpleado: 'EMP-13',
        email: 'pepe@example.com',
        nombre: 'Pepe',
        apellidos: 'Ruiz',
        roles: 'EMPLOYEE',
        operacion: [],
      },
    ]);
    httpTesting.verify();
  });

  it('rejects operations with an unrecognized state', async () => {
    const repository = TestBed.inject(EmpleadosHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    httpTesting.expectOne('http://localhost:8080/empleado/listaempleados').flush([
      {
        numeroEmpleado: 'EMP-12',
        email: 'carlos@example.com',
        nombre: 'Carlos',
        apellidos: 'García López',
        roles: 'EMPLOYEE',
        operacion: [
          {
            idOperacion: 19,
            numeroOperacion: 'OP-1',
            descripcion: 'Revisión',
            empleadoId: 12,
            numeroEmpleado: 'EMP-12',
            nombreEmpleado: 'Carlos',
            estado: 'UNKNOWN',
            ordenTrabajoId: 72,
            numeroOrden: 'OT-72',
          },
        ],
      },
    ]);

    await expect(result).rejects.toThrow('Estado de operación no reconocido: UNKNOWN');
  });

  it('loads one employee from the endpoint using its numeric ID', async () => {
    const repository = TestBed.inject(EmpleadosHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getById(12));

    const request = httpTesting.expectOne('http://localhost:8080/verempleado/12');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 12,
      numeroEmpleado: 'EMP-12',
      email: 'carlos@example.com',
      nombre: 'Carlos',
      apellidos: 'García López',
      roles: 'EMPLOYEE',
      operacion: [],
    });

    await expect(result).resolves.toMatchObject({ id: 12, numeroEmpleado: 'EMP-12' });
    httpTesting.verify();
  });

  it('updates employee details without sending a password or employee number', async () => {
    const repository = TestBed.inject(EmpleadosHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const data = {
      email: 'carlos.nuevo@example.com',
      roles: UserRole.EMPLOYEE,
      nombre: 'Carlos',
      apellidos: 'García',
      telefono: '612345678',
      especialidad: 'Soporte',
      departamento: 'Atención',
    };
    const result = firstValueFrom(repository.update(12, data));

    const request = httpTesting.expectOne(
      'http://localhost:8080/empleado/actualizarempleado/12',
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(data);
    request.flush({
      idEmpleado: 12,
      numeroEmpleado: 'EMP-12',
      ...data,
      operacion: [],
    });

    await expect(result).resolves.toMatchObject({
      id: 12,
      email: 'carlos.nuevo@example.com',
      nombre: 'Carlos',
    });
    httpTesting.verify();
  });

  it('rejects a response that is not a list', async () => {
    const repository = TestBed.inject(EmpleadosHttpRepository);
    const httpTesting = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getAll());

    httpTesting
      .expectOne('http://localhost:8080/empleado/listaempleados')
      .flush({ content: [] });

    await expect(result).rejects.toThrow(
      'La respuesta del listado de empleados debe ser una lista.',
    );
  });

  it('fails explicitly when the endpoint has not been configured', () => {
    TestBed.overrideProvider(API_CONFIG, {
      useValue: {
        ...apiConfig,
        employees: { url: '[EMPLOYEES_ENDPOINT]', method: null, responseKind: 'json' },
      },
    });
    const repository = TestBed.inject(EmpleadosHttpRepository);

    expect(() => repository.getAll()).toThrow(
      'Configura el endpoint de listado de empleados antes de realizar esta solicitud.',
    );
  });
});
