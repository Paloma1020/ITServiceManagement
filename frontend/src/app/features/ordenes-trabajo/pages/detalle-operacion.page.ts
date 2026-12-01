import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { GetOperacionUseCase } from '../../../application/use-cases/operaciones/get-operacion.use-case';
import { Operacion } from '../../../domain/entities/operacion';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/">
          <span class="brand-mark">b</span><span>bitcare</span>
        </a>
        <div class="workspace-label">ESPACIO DE TRABAJO</div>
        <nav class="dashboard-nav" aria-label="Navegación principal">
          <a class="nav-link" routerLink="/ordenes-trabajo">
            <span>▤</span>
            Órdenes de trabajo
          </a>
        </nav>
        <div class="sidebar-bottom"><span class="sidebar-note">Tu cuidado, conectado.</span></div>
      </aside>

      <section class="dashboard-main">
        <header class="dashboard-header">
          <div class="user-menu">
            <div class="user-meta">
              <strong>Bitcare</strong>
              <span>Gestión de operaciones</span>
            </div>
          </div>
        </header>

        <main class="dashboard-content">
          <a class="record-back-link" routerLink="/ordenes-trabajo">← Volver a órdenes</a>
          <span class="eyebrow">GESTIÓN DE OPERACIONES</span>
          <div class="dashboard-title-row">
            <div>
              <h1>Detalle de operación</h1>
              <p>Consulta la información de la operación seleccionada.</p>
            </div>
            <span class="welcome-icon" aria-hidden="true">▤</span>
          </div>

          @if (error()) {
            <div class="notice notice-error records-error" role="alert">
              <span>{{ error() }}</span>
              <button class="records-retry" type="button" (click)="loadOperation()">
                Reintentar
              </button>
            </div>
          } @else if (loading()) {
            <p class="records-state" role="status">Cargando operación…</p>
          } @else if (operation(); as item) {
            <article class="record-detail" aria-label="Información de la operación">
              <h2>Operación {{ item.numeroOperacion }}</h2>
              <dl>
                <dt>ID</dt>
                <dd>{{ item.id ?? '—' }}</dd>
                <dt>Descripción</dt>
                <dd>{{ item.descripcion }}</dd>
                <dt>Estado</dt>
                <dd>{{ item.estado }}</dd>
                <dt>Empleado</dt>
                <dd>{{ item.nombreEmpleado }} · {{ item.numeroEmpleado }}</dd>
                <dt>ID del empleado</dt>
                <dd>{{ item.empleadoId }}</dd>
                <dt>Orden de trabajo</dt>
                <dd>{{ item.numeroOrden }}</dd>
                <dt>ID de la orden</dt>
                <dd>{{ item.ordenTrabajoId }}</dd>
              </dl>
            </article>
          }
        </main>
      </section>
    </div>
  `,
  styles: [
    `
      .record-detail {
        margin-top: 1.25rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.875rem;
        background: var(--color-surface, #fff);
      }

      .record-detail h2 {
        margin: 0 0 1rem;
      }

      .record-detail dl {
        display: grid;
        grid-template-columns: minmax(8rem, auto) 1fr;
        gap: 0.75rem 1rem;
        margin: 0;
      }

      .record-detail dt {
        color: var(--color-text-muted, #6b7280);
      }

      .record-detail dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      .record-back-link {
        display: inline-block;
        margin-bottom: 1rem;
      }
    `,
  ],
})
export class DetalleOperacionPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly getOperacion = inject(GetOperacionUseCase);

  readonly operation = signal<Operacion | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');

  private get operationId(): number | null {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || !/^[1-9]\d*$/.test(id)) return null;
    const parsedId = Number(id);
    return Number.isSafeInteger(parsedId) ? parsedId : null;
  }

  ngOnInit(): void {
    void this.loadOperation();
  }

  async loadOperation(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    this.operation.set(null);
    try {
      const id = this.operationId;
      if (id === null) {
        throw new Error('El identificador de la operación debe ser un entero positivo.');
      }
      this.operation.set(await firstValueFrom(this.getOperacion.execute(id)));
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cargar la operación solicitada.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
