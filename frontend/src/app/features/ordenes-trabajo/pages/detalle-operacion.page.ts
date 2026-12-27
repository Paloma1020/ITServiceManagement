import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { GetOperacionUseCase } from '../../../application/use-cases/operaciones/get-operacion.use-case';
import { SessionService } from '../../../core/auth/services/session.service';
import { UserRole } from '../../../domain/enums/user-role';
import { EstadoOperacion } from '../../../domain/enums/estadoOperacion';
import { Estado } from '../../../domain/enums/estado';
import { UpdateOperacionEstadoUseCase } from '../../../application/use-cases/operaciones/update-operacion-estado.use-case';
import { GetOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/get-orden-trabajo.use-case';
import { UpdateEstadoOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/update-estado-orden-trabajo.use-case';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';
import { DispositivoDetalle } from '../../../domain/entities/dispositivo-detalle';
import { OperacionDetalle } from '../../../domain/entities/operacion-detalle';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink, WorkspaceLayoutComponent],
  template: `
    <app-workspace-layout>
      <main class="dashboard-content">
        <div>
          <a class="record-back-link" routerLink="/operaciones">
            <span aria-hidden="true">←</span> Volver a operaciones
          </a>
        </div>
        <span class="eyebrow"
          >GESTIÓN DE OPERACIONES <span aria-hidden="true">/</span> DETALLE</span
        >
        <div class="dashboard-title-row">
          <div>
            <h1>Detalle de operación</h1>
            <p>Información, asignación y seguimiento del trabajo.</p>
          </div>
          <span class="welcome-icon" aria-hidden="true">⚙</span>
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
          @if (success()) {
            <div class="notice notice-success" role="status">{{ success() }}</div>
          }
          @if (orderStateSyncWarning()) {
            <div class="notice notice-error" role="alert">{{ orderStateSyncWarning() }}</div>
          }
          <article class="order-detail-card" aria-label="Información de la operación">
            <header class="report-section-header">
              <div>
                <h2>Operación {{ item.numeroOperacion }}</h2>
                <p>Identificador #{{ item.idOperacion ?? operationId ?? '—' }}</p>
              </div>
              <label class="operation-status-field">
                <span class="report-label">Estado actual</span>
                <select
                  [value]="selectedState()"
                  [disabled]="savingState()"
                  (change)="onStateChange($event)"
                >
                  @for (state of states; track state) {
                    <option [value]="state" [selected]="state === selectedState()">
                      {{ stateLabel(state) }}
                    </option>
                  }
                </select>
              </label>
            </header>
            @if (selectedState() !== item.estado) {
              <div class="form-actions operation-state-actions">
                <button type="button" (click)="cancelStateChange()" [disabled]="savingState()">
                  Cancelar
                </button>
                <button
                  type="button"
                  class="save-action"
                  (click)="saveState()"
                  [disabled]="savingState()"
                >
                  {{ savingState() ? 'Guardando...' : 'Guardar estado' }}
                </button>
              </div>
            }

            <div class="report-grid">
              <!-- Empleado asignado -->
              <section class="report-field">
                <span class="report-label">Empleado asignado</span>
                <strong class="report-value">
                  {{ item.nombreEmpleado }} · {{ item.numeroEmpleado }}
                </strong>
              </section>

              <!-- Orden de trabajo -->
              <section class="report-field">
                <span class="report-label">Orden de trabajo</span>
                <strong class="report-value">
                  <a [routerLink]="['/ordenes-trabajo', item.ordenTrabajoId]">
                    {{ item.numeroOrden }}
                  </a>
                </strong>
              </section>
              <!-- Fechas -->
              <section class="report-field">
                <span class="report-label">Fecha de creación</span>
                <strong class="report-value">
                  {{ item.dateCreation ? (item.dateCreation | date: 'dd/MM/yyyy HH:mm') : '—' }}
                </strong>
              </section>

              <section class="report-field">
                <span class="report-label">Última actualización</span>
                <strong class="report-value">
                  {{ item.dateUpdate ? (item.dateUpdate | date: 'dd/MM/yyyy HH:mm') : '—' }}
                </strong>
              </section>
              <!-- Descripción de la operación -->
              <section class="report-field report-field-wide">
                <span class="report-label">Descripción</span>
                <strong class="report-value report-value-description">
                  {{ item.descripcion }}
                </strong>
              </section>

              <!-- Dispositivo -->
              <section class="report-field">
                <span class="report-label">Dispositivo</span>
                <strong class="report-value">
                  {{ item.numeroDispositivo }}
                </strong>
              </section>

              <section class="report-field">
                <span class="report-label">Tipo de dispositivo</span>
                <strong class="report-value">
                  {{ item.tipo || '—' }}
                </strong>
              </section>

              <section class="report-field">
                <span class="report-label">Marca</span>
                <strong class="report-value">
                  {{ item.marca || '—' }}
                </strong>
              </section>

              <section class="report-field">
                <span class="report-label">Modelo</span>
                <strong class="report-value">
                  {{ item.modelo || '—' }}
                </strong>
              </section>

              <section class="report-field">
                <span class="report-label">Número de serie</span>
                <strong class="report-value">
                  {{ item.numSerie || '—' }}
                </strong>
              </section>

              <section class="report-field report-field-wide">
                <span class="report-label">Descripción del dispositivo</span>
                <strong class="report-value report-value-description">
                  {{ item.descriDispo || '—' }}
                </strong>
              </section>
            </div>
          </article>
        }
      </main>
    </app-workspace-layout>
  `,
  styles: [
    `
      .record-back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        margin-bottom: 1.25rem;
        color: var(--color-text-muted, #64748b);
        font-size: 0.925rem;
        font-weight: 650;
        text-decoration: none;
        transition:
          color 160ms ease,
          gap 160ms ease;
      }

      .record-back-link:hover {
        gap: 0.65rem;
        color: var(--color-primary, #2563eb);
      }

      .record-back-link:focus-visible,
      .report-field a:focus-visible,
      .operation-status-field select:focus-visible {
        outline: 3px solid rgb(91 76 179 / 22%);
        outline-offset: 3px;
      }

      .dashboard-content > .eyebrow {
        letter-spacing: 0.11em;
      }

      .dashboard-title-row {
        margin-bottom: 1.5rem;
      }

      .record-detail {
        position: relative;
        overflow: hidden;
        margin-top: 1rem;
        padding: clamp(1.25rem, 3vw, 2rem);
        border: 1px solid var(--color-border, #e2e8f0);
        border-radius: 1.25rem;
        background: var(--color-surface, #fff);
        box-shadow: 0 16px 40px rgb(15 23 42 / 7%);
      }

      .record-detail::before {
        position: absolute;
        inset: 0 0 auto;
        height: 4px;
        background: linear-gradient(90deg, #2563eb, #6366f1 55%, #a5b4fc);
        content: '';
      }

      .record-detail-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1.5rem;
        padding: 0.4rem 0 1.5rem;
        border-bottom: 1px solid var(--color-border, #e8edf4);
      }

      .operation-heading {
        display: flex;
        align-items: center;
        gap: 1rem;
        min-width: 0;
      }

      .operation-mark {
        display: grid;
        width: 3.25rem;
        height: 3.25rem;
        flex: 0 0 auto;
        place-items: center;
        border: 1px solid #dbeafe;
        border-radius: 1rem;
        background: linear-gradient(145deg, #eff6ff, #eef2ff);
        color: #3455c7;
        font-size: 1.4rem;
      }

      .operation-heading > div {
        min-width: 0;
      }

      .record-detail-header h2 {
        margin: 0.25rem 0 0.2rem;
        color: var(--color-text, #172033);
        font-size: clamp(1.45rem, 3vw, 1.9rem);
        letter-spacing: -0.035em;
        line-height: 1.15;
      }

      .record-detail-label {
        color: var(--color-text-muted, #64748b);
        font-size: 0.72rem;
        font-weight: 750;
        letter-spacing: 0.12em;
      }

      .operation-id {
        color: var(--color-text-muted, #64748b);
        font-size: 0.82rem;
      }

      .operation-state-editor {
        display: grid;
        gap: 0.45rem;
        flex: 0 0 auto;
        color: var(--color-text-muted, #64748b);
        font-size: 0.7rem;
        font-weight: 750;
        letter-spacing: 0.1em;
      }

      .operation-state-editor select {
        min-width: 12rem;
        padding: 0.7rem 2.25rem 0.7rem 0.85rem;
        border: 1px solid #d8e0ec;
        border-radius: 0.75rem;
        background-color: #fff;
        color: var(--color-text, #172033);
        font-size: 0.9rem;
        font-weight: 700;
        letter-spacing: 0;
        cursor: pointer;
        transition:
          border-color 160ms ease,
          box-shadow 160ms ease;
      }

      .operation-state-editor select:hover:not(:disabled) {
        border-color: #93a8ed;
      }

      .operation-state-editor select:focus {
        border-color: #6684e8;
        box-shadow: 0 0 0 3px rgb(76 110 220 / 12%);
        outline: 0;
      }

      .operation-state-editor select:disabled {
        background: #f8fafc;
        cursor: wait;
      }

      .operation-state-actions {
        display: flex;
        gap: 0.65rem;
        margin: 1rem 0 0;
        justify-content: flex-end;
      }

      .operation-state-actions button {
        min-height: 2.6rem;
        padding: 0.6rem 1rem;
        border: 1px solid var(--color-border, #dbe2ec);
        border-radius: 0.7rem;
        background: #fff;
        color: var(--color-text, #334155);
        font: inherit;
        font-size: 0.875rem;
        font-weight: 700;
        cursor: pointer;
        transition:
          transform 160ms ease,
          box-shadow 160ms ease,
          background 160ms ease;
      }

      .operation-state-actions button:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 5px 12px rgb(15 23 42 / 9%);
      }

      .operation-state-actions button.save-action {
        border-color: #3455c7;
        background: #3455c7;
        color: #fff;
      }

      .operation-state-actions button.save-action:hover:not(:disabled) {
        background: #2947ae;
      }

      .operation-state-actions button:disabled {
        opacity: 0.6;
        cursor: wait;
      }

      .operation-success {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        margin: 0 0 1rem;
        padding: 0.85rem 1rem;
        border: 1px solid #a7f3d0;
        border-radius: 0.75rem;
        background: #ecfdf5;
        color: #047857;
        font-weight: 650;
      }

      .operation-success span {
        display: grid;
        width: 1.35rem;
        height: 1.35rem;
        place-items: center;
        border-radius: 50%;
        background: #d1fae5;
        font-size: 0.8rem;
      }

      .record-detail-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
        margin-top: 1.5rem;
      }

      .record-detail-section {
        min-width: 0;
        min-height: 8rem;
        padding: 1.15rem;
        border: 1px solid #edf1f6;
        border-radius: 0.9rem;
        background: linear-gradient(145deg, #fbfdff, #f7f9fc);
        transition:
          border-color 160ms ease,
          transform 160ms ease;
      }

      .record-detail-section:hover {
        transform: translateY(-2px);
        border-color: #dbe5f4;
      }

      .record-detail-wide {
        grid-column: 1 / -1;
        min-height: 6rem;
      }

      .record-detail-section h3 {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        margin: 0 0 0.85rem;
        color: var(--color-text-muted, #64748b);
        font-size: 0.78rem;
        font-weight: 750;
        letter-spacing: 0.025em;
      }

      .record-detail-section h3 span {
        display: grid;
        width: 1.65rem;
        height: 1.65rem;
        place-items: center;
        border-radius: 0.5rem;
        background: #eaf0ff;
        color: #435fca;
        font-size: 0.85rem;
      }

      .record-detail-section p {
        margin: 0 0 0.4rem;
        color: var(--color-text, #172033);
        font-size: 1rem;
        font-weight: 750;
        line-height: 1.55;
        overflow-wrap: anywhere;
      }

      .record-detail-section .detail-reference {
        display: block;
        color: var(--color-text-muted, #64748b);
        font-size: 0.84rem;
      }

      .record-detail-section a {
        display: inline-block;
        margin-bottom: 0.4rem;
        color: #3455c7;
        font-size: 1rem;
        font-weight: 800;
        text-decoration: none;
      }

      .record-detail-section a:hover {
        color: #243f9d;
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      .record-detail-footer {
        display: flex;
        gap: clamp(1.5rem, 5vw, 4rem);
        margin-top: 1.5rem;
        padding: 1.1rem 0 0;
        border-top: 1px solid #e8edf4;
      }

      .record-detail-footer div {
        display: grid;
        gap: 0.35rem;
      }

      .record-detail-footer span {
        color: var(--color-text-muted, #64748b);
        font-size: 0.68rem;
        font-weight: 750;
        letter-spacing: 0.1em;
      }

      .record-detail-footer strong {
        color: var(--color-text, #334155);
        font-size: 0.875rem;
      }

      .order-detail-card {
        margin-top: 1.5rem;
        padding: 1.5rem;
        border: 1px solid var(--color-border);
        border-radius: 1rem;
        background: var(--color-surface);
        box-shadow: 0 0.5rem 1.5rem rgb(15 23 42 / 4%);
      }

      .report-section-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1.25rem;
      }

      .report-section-header h2 {
        margin: 0;
      }

      .report-section-header p {
        margin: 0.35rem 0 0;
        color: var(--color-muted);
      }

      .report-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem 1.25rem;
      }

      .report-field {
        min-width: 0;
        padding: 0.85rem 0;
        border-bottom: 1px solid var(--color-border);
      }

      .report-field-wide {
        grid-column: 1 / -1;
      }

      .report-label {
        display: block;
        margin-bottom: 0.4rem;
        color: var(--color-muted);
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.045em;
        text-transform: uppercase;
      }

      .report-value {
        display: block;
        min-height: 1.5rem;
        overflow-wrap: anywhere;
        color: var(--color-ink);
        font-weight: 600;
      }

      .report-value-description {
        white-space: pre-wrap;
      }

      .report-field a {
        color: var(--color-primary);
        font-weight: 700;
        text-decoration: none;
      }

      .report-field a:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      .operation-status-field {
        display: grid;
        flex: 0 1 16rem;
        gap: 0.45rem;
        min-width: min(100%, 14rem);
      }

      .operation-status-field select {
        width: 100%;
        min-height: 2.75rem;
        padding: 0.65rem 2.25rem 0.65rem 0.75rem;
        border: 1px solid var(--color-border);
        border-radius: 0.5rem;
        background-color: white;
        color: var(--color-ink);
        font: inherit;
        cursor: pointer;
      }

      .operation-state-actions {
        margin: 0 0 1rem;
      }

      .operation-state-actions button {
        min-height: 2.75rem;
        padding: 0.65rem 1rem;
        border: 1px solid var(--color-border);
        border-radius: 0.5rem;
        background: var(--color-background);
        color: var(--color-ink);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }

      .operation-state-actions button[type='button'] {
        background: var(--color-background);
        color: var(--color-ink);
      }

      .operation-state-actions button.save-action {
        border-color: var(--color-primary);
        background: var(--color-primary);
        color: white;
      }

      .operation-state-actions button.save-action:hover:not(:disabled) {
        background: var(--color-primary-dark);
      }

      @media (max-width: 700px) {
        .record-detail-header {
          align-items: stretch;
          flex-direction: column;
        }

        .operation-state-editor select {
          width: 100%;
        }

        .record-detail-grid {
          grid-template-columns: 1fr;
        }

        .record-detail-wide {
          grid-column: auto;
        }

        .record-detail-footer {
          flex-wrap: wrap;
          gap: 1rem 2rem;
        }
      }

      @media (max-width: 600px) {
        .order-detail-card {
          padding: 1rem;
        }

        .report-grid {
          grid-template-columns: 1fr;
        }

        .report-field-wide {
          grid-column: auto;
        }

        .report-section-header {
          flex-direction: column;
        }

        .operation-status-field,
        .operation-status-field select {
          width: 100%;
        }

        .operation-state-actions {
          flex-direction: column;
        }

        .operation-state-actions button {
          width: 100%;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .record-back-link,
        .record-detail-section,
        .operation-state-editor select,
        .operation-state-actions button {
          transition: none;
        }
      }
    `,
  ],
})
export class DetalleOperacionPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly getOperacion = inject(GetOperacionUseCase);
  private readonly updateOperacionEstado = inject(UpdateOperacionEstadoUseCase);
  private readonly getOrder = inject(GetOrdenTrabajoUseCase);
  private readonly updateOrderState = inject(UpdateEstadoOrdenTrabajoUseCase);
  private readonly session = inject(SessionService);
  readonly devices = signal<DispositivoDetalle[]>([]);
  readonly operation = signal<OperacionDetalle | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly orderStateSyncWarning = signal('');
  readonly savingState = signal(false);
  readonly states = Object.values(EstadoOperacion);
  readonly selectedState = signal(EstadoOperacion.PENDIENTE);

  get dashboardRoute(): string[] {
    return this.session.role() === UserRole.ADMIN ? ['/admin/dashboard'] : ['/employee/dashboard'];
  }

  stateLabel(state: OperacionDetalle['estado']): string {
    switch (state) {
      case 'PENDIENTE':
        return 'Pendiente';
      case 'EN_PROCESO':
        return 'En proceso';
      case EstadoOperacion.FINALIZADO:
        return 'Finalizada';
      case EstadoOperacion.CANCELADO:
        return 'Cancelada';
      default:
        return 'Desconocido';
    }
  }

  get operationId(): number | null {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || !/^[1-9]\d*$/.test(id)) return null;
    const parsedId = Number(id);
    return Number.isSafeInteger(parsedId) ? parsedId : null;
  }

  ngOnInit(): void {
    void this.loadOperation();
  }

  onStateChange(event: Event): void {
    this.selectedState.set((event.target as HTMLSelectElement).value as EstadoOperacion);
  }

  cancelStateChange(): void {
    const operation = this.operation();
    if (operation) this.selectedState.set(operation.estado);
  }

  async saveState(): Promise<void> {
    const operation = this.operation();
    const id = this.operationId;
    const selectedState = this.selectedState();
    if (!operation || id === null || selectedState === operation.estado) return;

    this.savingState.set(true);
    this.error.set('');
    this.success.set('');
    this.orderStateSyncWarning.set('');
    try {
      await firstValueFrom(this.updateOperacionEstado.execute(id, { estado: selectedState }));
      const updatedOperation = { ...operation, estado: selectedState };
      this.operation.set(updatedOperation);
      this.orderStateSyncWarning.set(
        (await this.syncOrderStateWithOperations(updatedOperation)) ?? '',
      );
      this.success.set('Estado actualizado correctamente.');
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el estado de la operación.',
      );
    } finally {
      this.savingState.set(false);
    }
  }

  private async syncOrderStateWithOperations(
    updatedOperation: OperacionDetalle,
  ): Promise<string | null> {
    const orderId = updatedOperation.ordenTrabajoId;

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return 'La operación se guardó, pero no se pudo sincronizar la orden: falta un ID de orden válido.';
    }

    try {
      const order = await firstValueFrom(this.getOrder.execute(orderId));

      const operationIncluded = order.operaciones.some(
        (operation) =>
          operation.id === updatedOperation.idOperacion ||
          operation.numeroOperacion === updatedOperation.numeroOperacion,
      );

      if (!operationIncluded) {
        return 'La operación se guardó, pero la orden no devolvió su lista actualizada de operaciones.';
      }

      const operations = order.operaciones.map((operation) =>
        operation.id === updatedOperation.idOperacion ||
        operation.numeroOperacion === updatedOperation.numeroOperacion
          ? updatedOperation
          : operation,
      );

      // El estado de la orden siempre es Estado.
      const nextState: Estado | null = operations.some(
        (operation) => operation.estado === EstadoOperacion.EN_PROCESO,
      )
        ? Estado.EN_PROCESO
        : operations.length > 0 &&
            operations.every((operation) => operation.estado === EstadoOperacion.FINALIZADO)
          ? Estado.FINALIZADO
          : null;

      if (nextState === null || nextState === order.estado) {
        return null;
      }

      await firstValueFrom(this.updateOrderState.execute(orderId, { estado: nextState }));

      return null;
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : 'Error del servidor.';

      return `La operación se guardó, pero no se pudo actualizar el estado de la orden: ${reason}`;
    }
  }

  async loadOperation(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    this.operation.set(null);
    try {
      const id = this.operationId;
      if (id === null) {
        throw new Error('El identificador de la operación debe ser un entero positivo.');
      }
      const operation = await firstValueFrom(this.getOperacion.execute(id));
      const resolvedOperation =
        operation.idOperacion === undefined ? { ...operation, id } : operation;
      this.operation.set(resolvedOperation);
      this.selectedState.set(resolvedOperation.estado);
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cargar la operación solicitada.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
