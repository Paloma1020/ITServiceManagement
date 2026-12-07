import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiConfig, API_CONFIG } from '../../../src/app/infrastructure/http/api.config';
import { NotificacionesHttpRepository } from '../../../src/app/infrastructure/repositories/notificaciones-http.repository';

const apiConfig = {
  baseUrl: 'http://localhost:8080',
  clientNotifications: {
    url: '/notificacion/listarmisnotificaciones',
    method: 'GET',
    responseKind: 'json',
  },
  deleteNotification: {
    url: '/notificacion/eliminarNotificacion/{idNotificacion}',
    method: 'DELETE',
    responseKind: 'text',
  },
} as ApiConfig;

describe('NotificacionesHttpRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_CONFIG, useValue: apiConfig },
      ],
    });
  });

  it('loads and maps client notifications', async () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getForCurrentClient());

    const request = http.expectOne('http://localhost:8080/notificacion/listarmisnotificaciones');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 8,
        numeroNotificacion: 'NOT-8',
        mensaje: 'La orden está lista.',
        fecha: '2026-12-07T17:30:00',
        clienteId: 3,
        ordenTrabajoId: 12,
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        id: 8,
        numeroNotificacion: 'NOT-8',
        mensaje: 'La orden está lista.',
        fecha: '2026-12-07T17:30:00',
        clienteId: 3,
        ordenTrabajoId: 12,
      },
    ]);
    http.verify();
  });

  it('accepts notifications without optional relationship IDs', async () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getForCurrentClient());

    http.expectOne('http://localhost:8080/notificacion/listarmisnotificaciones').flush([
      {
        id: 8,
        numeroNotificacion: 'NOT-8',
        mensaje: 'Aviso general.',
        fecha: '2026-12-07T17:30:00',
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        id: 8,
        numeroNotificacion: 'NOT-8',
        mensaje: 'Aviso general.',
        fecha: '2026-12-07T17:30:00',
        clienteId: null,
        ordenTrabajoId: null,
      },
    ]);
    http.verify();
  });

  it('maps a notification with its ID and a timestamp-array date', async () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getForCurrentClient());

    http.expectOne('http://localhost:8080/notificacion/listarmisnotificaciones').flush([
      {
        id: 9,
        numeroNotificacion: 'NOT-9',
        mensaje: 'Aviso general.',
        fecha: [2026, 12, 7, 17, 30, 0],
      },
    ]);

    await expect(result).resolves.toEqual([
      {
        id: 9,
        numeroNotificacion: 'NOT-9',
        mensaje: 'Aviso general.',
        fecha: '2026-12-07T17:30:00',
        clienteId: null,
        ordenTrabajoId: null,
      },
    ]);
    http.verify();
  });

  it('rejects malformed notification data', async () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getForCurrentClient());

    http.expectOne('http://localhost:8080/notificacion/listarmisnotificaciones').flush([
      {
        id: 8,
        numeroNotificacion: 'NOT-8',
        mensaje: 'Aviso',
        fecha: 'not-a-date',
      },
    ]);

    await expect(result).rejects.toThrow(
      'La notificación en la posición 1 tiene una fecha no válida.',
    );
    http.verify();
  });

  it('rejects a notification without the ID required by the delete endpoint', async () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.getForCurrentClient());

    http.expectOne('http://localhost:8080/notificacion/listarmisnotificaciones').flush([
      {
        numeroNotificacion: 'NOT-8',
        mensaje: 'Aviso',
        fecha: '2026-12-07T17:30:00',
      },
    ]);

    await expect(result).rejects.toThrow(
      'La notificación en la posición 1 no tiene un ID válido.',
    );
    http.verify();
  });

  it('deletes a notification by its backend ID', async () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);
    const http = TestBed.inject(HttpTestingController);
    const result = firstValueFrom(repository.delete(8));

    const request = http.expectOne(
      'http://localhost:8080/notificacion/eliminarNotificacion/8',
    );
    expect(request.request.method).toBe('DELETE');
    request.flush('');

    await expect(result).resolves.toBeUndefined();
    http.verify();
  });

  it('rejects invalid IDs before sending the delete request', () => {
    const repository = TestBed.inject(NotificacionesHttpRepository);

    expect(() => repository.delete(0)).toThrow(
      'El identificador de la notificación debe ser un entero positivo.',
    );
  });
});
