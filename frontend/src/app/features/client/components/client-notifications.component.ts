import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { DeleteNotificacionUseCase } from '../../../application/use-cases/notificaciones/delete-notificacion.use-case';
import { ListMisNotificacionesUseCase } from '../../../application/use-cases/notificaciones/list-mis-notificaciones.use-case';
import { Notificacion } from '../../../domain/entities/notificacion';

@Component({
  selector: 'app-client-notifications',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="notification-menu">
      <button
        class="notification-trigger"
        type="button"
        aria-label="Notificaciones"
        [attr.aria-expanded]="open()"
        aria-controls="client-notifications"
        (click)="toggle()"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 6.75A2.25 2.25 0 0 1 5.25 4.5h13.5A2.25 2.25 0 0 1 21 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 17.25V6.75Zm1.9-.35 6.48 5.18a1 1 0 0 0 1.24 0l6.48-5.18"
          />
        </svg>
        @if (notifications().length > 0) {
          <span class="notification-count">{{ notifications().length }}</span>
        }
      </button>

      @if (open()) {
        <section
          id="client-notifications"
          class="notification-dropdown"
          aria-label="Notificaciones"
        >
          <div class="notification-heading">
            <h2>Notificaciones</h2>
            <button
              type="button"
              class="notification-refresh"
              (click)="loadNotifications()"
              [disabled]="loading()"
            >
              {{ loading() ? 'Cargando…' : 'Actualizar' }}
            </button>
          </div>

          @if (loadError()) {
            <div class="notification-error" role="alert">
              <span>{{ loadError() }}</span>
              <button
                type="button"
                class="notification-refresh"
                (click)="loadNotifications()"
                [disabled]="loading()"
              >
                Reintentar
              </button>
            </div>
          } @else if (loading()) {
            <p class="notification-state" role="status">Cargando notificaciones…</p>
          } @else {
            <ul class="notification-list">
              @for (notification of notifications(); track notification.id) {
                <li class="notification-item">
                  <div class="notification-content">
                    <strong>{{ notification.numeroNotificacion }}</strong>
                    <p>{{ notification.mensaje }}</p>
                    <time [attr.datetime]="notification.fecha">
                      {{ notification.fecha | date: 'dd/MM/yyyy HH:mm' }}
                    </time>
                  </div>
                  <button
                    class="notification-delete"
                    type="button"
                    [attr.aria-label]="'Eliminar notificación ' + notification.numeroNotificacion"
                    [disabled]="deletingId() !== null"
                    (click)="deleteNotification(notification)"
                  >
                    ×
                  </button>
                </li>
              } @empty {
                <li class="notification-state">No tienes notificaciones.</li>
              }
            </ul>
          }

          @if (actionError()) {
            <p class="notification-error" role="alert">{{ actionError() }}</p>
          }
        </section>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        flex: 0 0 auto;
      }

      .notification-menu {
        position: relative;
      }

      .notification-trigger {
        position: relative;
        display: grid;
        width: 2.75rem;
        height: 2.75rem;
        place-items: center;
        color: var(--color-primary);
        border: 1px solid var(--color-border);
        border-radius: 50%;
        background: #fff;
        cursor: pointer;
      }

      .notification-trigger svg {
        width: 1.35rem;
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 1.7;
      }

      .notification-trigger:focus-visible,
      .notification-delete:focus-visible,
      .notification-refresh:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
      }

      .notification-count {
        position: absolute;
        top: -0.25rem;
        right: -0.25rem;
        display: grid;
        min-width: 1.15rem;
        height: 1.15rem;
        place-items: center;
        padding: 0 0.2rem;
        color: #fff;
        border-radius: 1rem;
        background: var(--color-primary);
        font-size: 0.7rem;
        font-weight: 700;
      }

      .notification-dropdown {
        position: absolute;
        z-index: 25;
        top: calc(100% + 0.5rem);
        right: 0;
        width: min(23rem, calc(100vw - 2.5rem));
        max-height: 24rem;
        overflow-y: auto;
        padding: 1rem;
        border: 1px solid var(--color-border);
        border-radius: 0.875rem;
        background: #fff;
        color: #000;
        box-shadow: var(--shadow-card);
      }

      .notification-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid var(--color-border);
      }

      .notification-heading h2 {
        margin: 0;
        color: #000;
        font-size: 1rem;
      }

      .notification-refresh {
        padding: 0;
        color: var(--color-primary);
        border: 0;
        background: transparent;
        font: inherit;
        font-size: 0.8rem;
        cursor: pointer;
      }

      .notification-refresh:disabled,
      .notification-delete:disabled {
        cursor: wait;
        opacity: 0.6;
      }

      .notification-list {
        display: grid;
        gap: 0.75rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .notification-item {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.6rem;
        padding: 0.75rem 0 0;
      }

      .notification-item + .notification-item {
        border-top: 1px solid var(--color-border);
      }

      .notification-content {
        display: grid;
        min-width: 0;
        gap: 0.3rem;
      }

      .notification-content p {
        margin: 0;
        overflow-wrap: anywhere;
      }

      .notification-content time {
        color: var(--color-muted);
        font-size: 0.8rem;
      }

      .notification-delete {
        display: grid;
        width: 1.75rem;
        height: 1.75rem;
        flex: 0 0 auto;
        place-items: center;
        padding: 0;
        color: var(--color-muted);
        border: 0;
        border-radius: 50%;
        background: transparent;
        font-size: 1.25rem;
        line-height: 1;
        cursor: pointer;
      }

      .notification-delete:hover:not(:disabled) {
        color: var(--color-danger, #a32626);
        background: #f8eeee;
      }

      .notification-state,
      .notification-error {
        margin: 0;
        padding-top: 0.85rem;
        color: var(--color-muted);
        font-size: 0.9rem;
      }

      .notification-error {
        display: grid;
        gap: 0.5rem;
        color: var(--color-danger, #a32626);
      }

      @media (max-width: 700px) {
        .notification-trigger {
          width: 2.35rem;
          height: 2.35rem;
        }
      }
    `,
  ],
})
export class ClientNotificationsComponent implements OnInit {
  private readonly listNotifications = inject(ListMisNotificacionesUseCase);
  private readonly deleteNotificationUseCase = inject(DeleteNotificacionUseCase);
  readonly notifications = signal<Notificacion[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal('');
  readonly actionError = signal('');
  readonly open = signal(false);
  readonly deletingId = signal<number | null>(null);
  private loaded = false;

  ngOnInit(): void {
    void this.loadNotifications();
  }

  toggle(): void {
    const shouldOpen = !this.open();
    this.open.set(shouldOpen);
    if (shouldOpen && !this.loaded && !this.loading()) {
      void this.loadNotifications();
    }
  }

  async loadNotifications(): Promise<void> {
    this.loading.set(true);
    this.loadError.set('');
    try {
      this.notifications.set(await firstValueFrom(this.listNotifications.execute()));
      this.loaded = true;
    } catch (error: unknown) {
      this.loadError.set(
        error instanceof Error ? error.message : 'No se pudieron cargar tus notificaciones.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  async deleteNotification(notification: Notificacion): Promise<void> {
    if (this.deletingId() !== null) return;

    this.deletingId.set(notification.id);
    this.actionError.set('');
    try {
      await firstValueFrom(this.deleteNotificationUseCase.execute(notification.id));
      this.notifications.update((items) => items.filter((item) => item.id !== notification.id));
    } catch (error: unknown) {
      this.actionError.set(
        error instanceof Error ? error.message : 'No se pudo eliminar la notificación.',
      );
    } finally {
      this.deletingId.set(null);
    }
  }
}
