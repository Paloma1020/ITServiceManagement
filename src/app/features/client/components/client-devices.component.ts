import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ListDispositivosClienteActualUseCase } from '../../../application/use-cases/dispositivos/list-dispositivos-cliente-actual.use-case';
import { DispositivoDetalle } from '../../../domain/entities/dispositivo-detalle';

@Component({
  selector: 'app-client-devices',
  standalone: true,
  template: `
    <section aria-labelledby="client-devices-title">
      <div class="dashboard-section-heading">
        <div>
          <h2 id="client-devices-title">Dispositivos</h2>
          <p>
            Consulta la información de tus dispositivos.
            @if (!loading() && !error()) {
              {{ devices().length }} registrados.
            }
          </p>
        </div>
        <button
          class="records-retry"
          type="button"
          (click)="loadDevices()"
          [disabled]="loading()"
        >
          {{ loading() ? 'Cargando…' : 'Actualizar' }}
        </button>
      </div>

      @if (error()) {
        <div class="notice notice-error records-error" role="alert">
          <span>{{ error() }}</span>
          <button
            class="records-retry"
            type="button"
            (click)="loadDevices()"
            [disabled]="loading()"
          >
            Reintentar
          </button>
        </div>
      } @else if (loading()) {
        <p class="records-state" role="status">Cargando dispositivos…</p>
      } @else {
        <p class="notice" role="note">
          El contrato actual de dispositivos no incluye un campo de estado. Se mostrará cuando el
          backend confirme ese dato.
        </p>
        <div class="devices-list">
          @for (device of devices(); track device.numeroDispositivo) {
            <article class="device-card">
              <h3>{{ device.tipo }} · {{ device.numeroDispositivo }}</h3>
              <p>
                {{ device.marca || 'Marca no indicada' }}
                {{ device.modelo || '' }}
              </p>
              <dl>
                <dt>Número de serie</dt>
                <dd>{{ device.numSerie || '—' }}</dd>
                <dt>Cliente</dt>
                <dd>{{ device.nombreCliente }} · {{ device.idCliente }}</dd>
                <dt>Descripción</dt>
                <dd>{{ device.descripcion || '—' }}</dd>
                <dt>Fecha de registro</dt>
                <dd>{{ device.fechaRegistro }}</dd>
              </dl>
            </article>
          } @empty {
            <p class="records-state">No tienes dispositivos registrados.</p>
          }
        </div>
      }
    </section>
  `,
  styles: [
    `
      .devices-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
        gap: 1rem;
      }

      .device-card {
        padding: 1.25rem;
        border: 1px solid var(--color-border);
        border-radius: 0.875rem;
        background: #fff;
        box-shadow: var(--shadow-card);
      }

      .device-card h3 {
        margin: 0 0 0.35rem;
      }

      .device-card > p {
        margin: 0 0 1rem;
        color: var(--color-muted);
      }

      .device-card dl {
        display: grid;
        grid-template-columns: minmax(7rem, auto) 1fr;
        gap: 0.65rem 0.85rem;
        margin: 0;
        font-size: 0.85rem;
      }

      .device-card dt {
        color: var(--color-muted);
      }

      .device-card dd {
        margin: 0;
        overflow-wrap: anywhere;
      }
    `,
  ],
})
export class ClientDevicesComponent implements OnInit {
  private readonly listClientDevices = inject(ListDispositivosClienteActualUseCase);
  readonly devices = signal<DispositivoDetalle[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    this.loadDevices();
  }

  async loadDevices(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.devices.set(await firstValueFrom(this.listClientDevices.execute()));
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudieron cargar tus dispositivos.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
