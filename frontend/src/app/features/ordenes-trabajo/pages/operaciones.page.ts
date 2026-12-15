import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListOperacionesUseCase } from '../../../application/use-cases/operaciones/list-operaciones.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { Operacion } from '../../../domain/entities/operacion';
import { Estado } from '../../../domain/enums/estado';
import { UserRole } from '../../../domain/enums/user-role';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [RouterLink, DataTableComponent, WorkspaceLayoutComponent],
  styles: [
    `
      .operation-summary {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1rem;
        margin-bottom: 1rem;
      }
      .operation-summary article {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.875rem;
        background: var(--color-surface, #fff);
      }
      .operation-summary strong {
        font-size: 1.5rem;
      }
      .operation-row-clickable {
        cursor: pointer;
      }
      .operation-row-clickable:hover,
      .operation-row-clickable:focus {
        background: var(--color-background-soft, #f8fafc);
        outline: none;
      }
      @media (max-width: 700px) {
        .operation-summary {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
  template: `
    <app-workspace-layout>
      <main class="dashboard-content">
        <span class="eyebrow">GESTIÓN DE OPERACIONES</span>
        <div class="dashboard-title-row">
          <div>
            <h1>Operaciones</h1>
            <p>
              {{
                isEmployee
                  ? 'Consulta las operaciones asignadas a tu perfil.'
                  : 'Consulta todas las operaciones registradas.'
              }}
            </p>
          </div>
        </div>

        @if (error()) {
          <div class="notice notice-error records-error" role="alert">
            <span>{{ error() }}</span>
            <button type="button" class="records-retry" (click)="loadOperations()">
              Reintentar
            </button>
          </div>
        } @else if (loading()) {
          <p class="records-state" role="status">Cargando operaciones…</p>
        } @else {
          <section class="operation-summary" aria-label="Resumen de operaciones">
            <article>
              <span>Pendientes</span>
              <strong>{{ countByState(Estado.PENDIENTE) }}</strong>
            </article>
            <article>
              <span>En proceso</span>
              <strong>{{ countByState(Estado.EN_PROCESO) }}</strong>
            </article>
            <article>
              <span>Finalizados</span>
              <strong>{{ countByState(Estado.FINALIZADO) }}</strong>
            </article>
            <article>
              <span>Cancelados</span>
              <strong>{{ countByState(Estado.CANCELADO) }}</strong>
            </article>
          </section>

          <section class="records-card" aria-labelledby="operations-title">
            <div class="records-toolbar">
              <div>
                <h2 id="operations-title">Listado de operaciones</h2>
                <p>{{ filteredOperations.length }} de {{ operations().length }} operaciones</p>
              </div>
              <label class="records-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Buscar operación, empleado u orden"
                  aria-label="Buscar operaciones"
                  [value]="searchQuery()"
                  (input)="updateSearch($event)"
                />
              </label>
            </div>

            <app-data-table ariaLabel="Listado de operaciones">
              <table class="data-table">
                <thead>
                  <tr>
                    <th scope="col">Operación</th>
                    <th scope="col">Descripción</th>
                    <th scope="col">Empleado</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Orden</th>
                  </tr>
                </thead>
                <tbody>
                  @for (operation of paginatedOperations; track operation.numeroOperacion) {
                    <tr
                      [class.operation-row-clickable]="operationDetailId(operation) !== null"
                      [attr.tabindex]="operationDetailId(operation) !== null ? 0 : null"
                      [attr.role]="operationDetailId(operation) !== null ? 'link' : null"
                      [attr.aria-label]="
                        operationDetailId(operation) !== null
                          ? 'Ver detalle de la operación ' + operation.numeroOperacion
                          : null
                      "
                      (click)="openOperation(operation)"
                      (keydown.enter)="openOperation(operation, $event)"
                      (keydown.space)="openOperation(operation, $event)"
                    >
                      <td>
                        @if (operationDetailId(operation); as operationId) {
                          <a
                            [routerLink]="['/operaciones', operationId]"
                            (click)="$event.stopPropagation()"
                          >
                            {{ operation.numeroOperacion }}
                          </a>
                        } @else {
                          {{ operation.numeroOperacion }}
                        }
                      </td>
                      <td>{{ operation.descripcion }}</td>
                      <td>{{ operation.nombreEmpleado }} · {{ operation.numeroEmpleado }}</td>
                      <td>
                        <span
                          class="status-badge"
                          [class.status-pending]="operation.estado === Estado.PENDIENTE"
                          [class.status-progress]="operation.estado === Estado.EN_PROCESO"
                          [class.status-completed]="operation.estado === Estado.FINALIZADO"
                          [class.status-repaired]="operation.estado === Estado.REPARADO"
                          [class.status-delivered]="operation.estado === Estado.ENTREGADO"
                          [class.status-cancelled]="operation.estado === Estado.CANCELADO"
                        >
                          {{ stateLabel(operation.estado) }}
                        </span>
                      </td>
                      <td>
                        <a
                          [routerLink]="['/ordenes-trabajo', operation.ordenTrabajoId]"
                          (click)="$event.stopPropagation()"
                        >
                          {{ operation.numeroOrden }}
                        </a>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="records-state">
                        {{
                          searchQuery().trim()
                            ? 'No hay operaciones que coincidan con la búsqueda.'
                            : 'No hay operaciones disponibles.'
                        }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </app-data-table>
            <div class="pagination" aria-label="Paginación de operaciones">
              <span class="pagination-info">
                Mostrando
                {{ filteredOperations.length === 0 ? 0 : startIndex + 1 }}
                -
                {{ Math.min(startIndex + pageSize, filteredOperations.length) }}
                de {{ filteredOperations.length }} operaciones
              </span>
              <div class="pagination-controls">
                <button
                  class="page-button"
                  type="button"
                  aria-label="Página anterior"
                  [disabled]="currentPage() === 0"
                  (click)="previousPage()"
                >
                  ‹
                </button>
                <span class="page-number" aria-live="polite">
                  {{ filteredOperations.length === 0 ? 0 : currentPage() + 1 }} de {{ totalPages }}
                </span>
                <button
                  class="page-button"
                  type="button"
                  aria-label="Página siguiente"
                  [disabled]="currentPage() >= totalPages - 1"
                  (click)="nextPage()"
                >
                  ›
                </button>
              </div>
            </div>
          </section>
        }
      </main>
    </app-workspace-layout>
  `,
})
export class OperacionesPage implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listOperations = inject(ListOperacionesUseCase);

  readonly profile = this.session.profile;
  readonly operations = signal<Operacion[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly searchQuery = signal('');
  readonly logoutLoading = signal(false);
  readonly Estado = Estado;
  readonly Math = Math;
  readonly currentPage = signal(0);
  readonly pageSize = 4;

  ngOnInit(): void {
    void this.loadOperations();
  }

  get isAdmin(): boolean {
    return this.session.role() === UserRole.ADMIN;
  }

  get isEmployee(): boolean {
    return this.session.role() === UserRole.EMPLOYEE;
  }

  get roleLabel(): string {
    return this.isAdmin ? 'Administrador' : this.isEmployee ? 'Empleado' : 'Usuario';
  }

  get dashboardRoute(): string[] {
    return this.isAdmin ? ['/admin/dashboard'] : ['/employee/dashboard'];
  }

  get filteredOperations(): Operacion[] {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.operations();
    return this.operations().filter((operation) =>
      [
        operation.numeroOperacion,
        operation.descripcion,
        operation.nombreEmpleado,
        operation.numeroEmpleado,
        operation.numeroOrden,
        operation.estado,
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(query),
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredOperations.length / this.pageSize);
  }

  get startIndex(): number {
    return this.currentPage() * this.pageSize;
  }

  get paginatedOperations(): Operacion[] {
    return this.filteredOperations.slice(this.startIndex, this.startIndex + this.pageSize);
  }

  countByState(state: Estado): number {
    return this.operations().filter((operation) => operation.estado === state).length;
  }

  stateLabel(state: Estado): string {
    const labels: Record<Estado, string> = {
      [Estado.PENDIENTE]: 'Pendiente',
      [Estado.EN_PROCESO]: 'En curso',
      [Estado.FINALIZADO]: 'Finalizada',
      [Estado.REPARADO]: 'Reparada',
      [Estado.ENTREGADO]: 'Entregada',
      [Estado.CANCELADO]: 'Cancelada',
    };
    return labels[state] ?? String(state);
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.currentPage.set(0);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(0, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(Math.max(0, this.totalPages - 1), page + 1));
  }

  openOperation(operation: Operacion, event?: Event): void {
    const operationId = this.operationDetailId(operation);
    if (operationId === null) return;
    event?.preventDefault();
    void this.router.navigate(['/operaciones', operationId]);
  }

  operationDetailId(operation: Operacion): number | null {
    if (operation.id !== undefined && Number.isSafeInteger(operation.id) && operation.id > 0) {
      return operation.id;
    }

    const match = operation.numeroOperacion.match(/(\d+)$/);
    if (!match) return null;
    const operationId = Number(match[1]);
    return Number.isSafeInteger(operationId) && operationId > 0 ? operationId : null;
  }

  async loadOperations(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.operations.set(await firstValueFrom(this.listOperations.execute()));
      this.currentPage.set(0);
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudieron cargar las operaciones.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  async logout(): Promise<void> {
    this.logoutLoading.set(true);
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/login');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'No se pudo cerrar la sesión.';
      await this.router.navigateByUrl('/login', { state: { authError: message } });
    } finally {
      this.logoutLoading.set(false);
    }
  }
}
