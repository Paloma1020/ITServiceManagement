import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { DeleteNotificacionUseCase } from '../../../../src/app/application/use-cases/notificaciones/delete-notificacion.use-case';
import { ListMisNotificacionesUseCase } from '../../../../src/app/application/use-cases/notificaciones/list-mis-notificaciones.use-case';
import { ClientNotificationsComponent } from '../../../../src/app/features/client/components/client-notifications.component';

describe('ClientNotificationsComponent', () => {
  const notifications = [
    {
      id: 8,
      numeroNotificacion: 'NOT-8',
      mensaje: 'La orden está lista.',
      fecha: '2026-12-07T17:30:00',
      clienteId: 3,
      ordenTrabajoId: 12,
    },
  ];
  const listNotifications = { execute: vi.fn(() => of(notifications)) };
  const deleteNotification = { execute: vi.fn(() => of(undefined)) };
  let fixture: ComponentFixture<ClientNotificationsComponent>;

  beforeEach(() => {
    vi.clearAllMocks();
    listNotifications.execute.mockReturnValue(of(notifications));
    deleteNotification.execute.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [ClientNotificationsComponent],
      providers: [
        { provide: ListMisNotificacionesUseCase, useValue: listNotifications },
        { provide: DeleteNotificacionUseCase, useValue: deleteNotification },
      ],
    });
    fixture = TestBed.createComponent(ClientNotificationsComponent);
  });

  it('deletes the selected notification by ID and removes it from the list on success', async () => {
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.notification-trigger',
    ) as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(listNotifications.execute).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('La orden está lista.');

    const deleteButton = fixture.nativeElement.querySelector(
      '.notification-delete',
    ) as HTMLButtonElement;
    deleteButton.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(deleteNotification.execute).toHaveBeenCalledWith(8);
    expect(fixture.nativeElement.textContent).toContain('No tienes notificaciones.');
  });

  it('loads notifications on initialization and shows the count before opening the menu', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(listNotifications.execute).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('.notification-dropdown')).toBeNull();
    expect(
      (fixture.nativeElement.querySelector('.notification-count') as HTMLElement).textContent,
    ).toBe('1');
  });
});
