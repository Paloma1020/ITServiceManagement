import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../http/api.config';
import { EmpleadosHttpRepository } from './empleados-http.repository';

const apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:8080',
  login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
  register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
  clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
  clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
  employees: { url: '/empleado/listaempleados', method: 'GET', responseKind: 'json' },
  workOrders: { url: '[WORK_ORDERS_ENDPOINT]', method: null, responseKind: 'json' },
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
