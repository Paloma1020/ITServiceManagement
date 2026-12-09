import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import {
  AuthHttpRepository,
  LOGIN_RESPONSE_MAPPER,
  REGISTER_REQUEST_MAPPER,
} from '../../../src/app/infrastructure/repositories/auth-http.repository';

describe('AuthHttpRepository login', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: API_CONFIG,
          useValue: {
            baseUrl: 'http://localhost:8080',
            login: { url: '/auth/login', method: 'POST', responseKind: 'json' },
            register: { url: '/auth/register', method: 'POST', responseKind: 'json' },
            changePassword: {
              url: '/auth/cambiarpassword',
              method: 'PUT',
              responseKind: 'text',
            },
            updateProfile: {
              url: '/perfil/actualizarperfil',
              method: 'PUT',
              responseKind: 'text',
            },
            clients: { url: '[CLIENTS_ENDPOINT]', method: null, responseKind: 'json' },
            clientDevices: { url: '[CLIENT_DEVICES_ENDPOINT]', method: null, responseKind: 'json' },
            employees: { url: '[EMPLOYEES_ENDPOINT]', method: null, responseKind: 'json' },
            updateDevice: {
              url: '[UPDATE_DEVICE_ENDPOINT]',
              method: null,
              responseKind: 'text',
            },
            workOrders: { url: '[WORK_ORDERS_ENDPOINT]', method: null, responseKind: 'json' },
            workOrderById: {
              url: '[WORK_ORDER_BY_ID_ENDPOINT]',
              method: null,
              responseKind: 'json',
            },
            createWorkOrder: {
              url: '[CREATE_WORK_ORDER_ENDPOINT]',
              method: null,
              responseKind: 'json',
            },
            updateWorkOrder: {
              url: '[UPDATE_WORK_ORDER_ENDPOINT]',
              method: null,
              responseKind: 'json',
            },
            updateWorkOrderState: {
              url: '[UPDATE_WORK_ORDER_STATE_ENDPOINT]',
              method: null,
              responseKind: 'text',
            },
            logout: { url: '[LOGOUT_ENDPOINT]', method: null },
            currentUser: { url: '/perfil/actual', method: 'GET', responseKind: 'json' },
          } satisfies ApiConfig,
        },
      ],
    });
  });

  it('maps token and role from the LoginResponseDto object', () => {
    const mapLoginResponse = TestBed.inject(LOGIN_RESPONSE_MAPPER);

    expect(mapLoginResponse({ token: 'jwt-token', role: 'ADMIN' })).toEqual({
      token: 'jwt-token',
      role: 'ADMIN',
    });
  });

  it.each([
    null,
    'jwt-token',
    {},
    { token: '' },
    { token: 123, role: 'ADMIN' },
    { token: 'jwt-token' },
    { token: 'jwt-token', role: 'UNKNOWN' },
  ])('rejects incomplete or unsupported login response %s', (response) => {
    const mapLoginResponse = TestBed.inject(LOGIN_RESPONSE_MAPPER);

    expect(() => mapLoginResponse(response)).toThrow();
  });

  it('posts credentials and maps the LoginResponseDto token and role', async () => {
    const repository = TestBed.inject(AuthHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(
      repository.login({ email: 'ana@example.com', password: 'secret' }),
    );

    const request = http.expectOne('http://localhost:8080/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'ana@example.com', password: 'secret' });
    request.flush({ token: 'jwt-token', role: 'CLIENTE' });

    await expect(result).resolves.toEqual({ token: 'jwt-token', role: 'CLIENT' });
    http.verify();
  });

  it('sends registration fields to the configured endpoint', async () => {
    const repository = TestBed.inject(AuthHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const registration = {
      email: 'ana@example.com',
      password: 'secret123',
      nombre: 'Ana',
      apellidos: 'Pérez',
      direccion: 'Calle 1',
      fechaNacimiento: '1990-01-01',
      telefono: '600000000',
      telefonoEmpresa: '',
    };
    const result = firstValueFrom(repository.register(registration));

    const request = http.expectOne('http://localhost:8080/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: registration.email,
      password: registration.password,
      nombre: registration.nombre,
      apellidos: registration.apellidos,
      direccion: registration.direccion,
      fechaNacimiento: registration.fechaNacimiento,
      telefono: registration.telefono,
    });
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('maps registration data without requiring a custom mapper', () => {
    expect(
      TestBed.inject(REGISTER_REQUEST_MAPPER)({
        email: 'ana@example.com',
        password: 'secret123',
        nombre: 'Ana',
        apellidos: 'Pérez',
        direccion: 'Calle 1',
        fechaNacimiento: '1990-01-01',
        telefono: '600000000',
      }),
    ).toEqual({
      email: 'ana@example.com',
      password: 'secret123',
      nombre: 'Ana',
      apellidos: 'Pérez',
      direccion: 'Calle 1',
      fechaNacimiento: '1990-01-01',
      telefono: '600000000',
    });
  });

  it('fetches the current user profile from the authenticated session endpoint', async () => {
    const repository = TestBed.inject(AuthHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getCurrentUser());

    const request = http.expectOne('http://localhost:8080/perfil/actual');
    expect(request.request.method).toBe('GET');
    request.flush({
      email: 'ana@example.com',
      role: 'CLIENTE',
      nombre: 'Ana',
      apellidos: 'Pérez',
      telefono: '600000000',
    });

    await expect(result).resolves.toEqual({
      email: 'ana@example.com',
      role: 'CLIENT',
      nombre: 'Ana',
      apellidos: 'Pérez',
      telefono: '600000000',
    });
    http.verify();
  });

  it('changes the authenticated user password with the repeated password field', async () => {
    const repository = TestBed.inject(AuthHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const data = {
      currentPassword: 'current-123',
      newPassword: 'new-pass-123',
      repeatPassword: 'new-pass-123',
    };
    const result = firstValueFrom(repository.changePassword(data));

    const request = http.expectOne('http://localhost:8080/auth/cambiarpassword');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(data);
    request.flush('Contraseña cambiada');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('rejects a password change when the new password confirmation differs', () => {
    const repository = TestBed.inject(AuthHttpRepository);

    expect(() =>
      repository.changePassword({
        currentPassword: 'current-123',
        newPassword: 'new-pass-123',
        repeatPassword: 'other-pass-123',
      }),
    ).toThrow('La nueva contraseña y su repetición no coinciden.');
  });

  it('updates the authenticated user profile with the configured PUT endpoint', async () => {
    const repository = TestBed.inject(AuthHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const data = {
      email: 'ana.actualizada@example.com',
      nombre: 'Ana',
      apellidos: 'Pérez',
      telefono: '611111111',
      departamento: 'Atención',
      especialidad: '',
    };
    const result = firstValueFrom(repository.updateProfile(data));

    const request = http.expectOne('http://localhost:8080/perfil/actualizarperfil');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(data);
    request.flush('Perfil actualizado');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });
});
