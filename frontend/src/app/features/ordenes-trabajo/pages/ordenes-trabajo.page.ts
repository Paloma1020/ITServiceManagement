import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListOrdenesTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/list-ordenes-trabajo.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import { UserRole } from '../../../domain/enums/user-role';
import { DeleteOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/delete-orden-trabajo.use-case';
import { Estado } from '../../../domain/enums/estado';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [RouterLink, DataTableComponent, WorkspaceLayoutComponent],
  styles: [
    `
      .order-summary {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 1rem;
        margin-bottom: 1rem;
      }
      .order-summary article {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.875rem;
        background: var(--color-surface, #fff);
      }
      .order-summary strong {
        font-size: 1.5rem;
      }
      @media (max-width: 700px) {
        .order-summary {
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
            <h1>Órdenes de trabajo</h1>
            <p>Consulta las órdenes de trabajo disponibles para tu perfil.</p>
          </div>
        </div>

        @if (error()) {
          <div class="notice notice-error records-error" role="alert">
            <span>{{ error() }}</span>
            <button type="button" class="records-retry" (click)="loadOrders()">Reintentar</button>
          </div>
        } @else if (loading()) {
          <p class="records-state" role="status">Cargando órdenes de trabajo…</p>
        } @else {
          <section class="order-summary" aria-label="Resumen de órdenes de trabajo">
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
              <span>Reparados</span>
              <strong>{{ countByState(Estado.REPARADO) }}</strong>
            </article>
            <article>
              <span>Entregados</span>
              <strong>{{ countByState(Estado.ENTREGADO) }}</strong>
            </article>
            <article>
              <span>Cancelados</span>
              <strong>{{ countByState(Estado.CANCELADO) }}</strong>
            </article>
          </section>

          <section class="records-card" aria-labelledby="work-orders-title">
            <div class="records-toolbar">
              <div>
                <h2 id="work-orders-title">Listado de órdenes</h2>
                <p>{{ filteredOrders.length }} de {{ orders().length }} órdenes</p>
              </div>
              <label class="records-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Buscar orden, cliente o empleado"
                  aria-label="Buscar órdenes de trabajo"
                  [value]="searchQuery()"
                  (input)="updateSearch($event)"
                />
              </label>
              <div class="records-toolbar-actions">
                <a class="button button-primary" routerLink="/ordenes-trabajo/crear">Añadir</a>
                <button
                  class="button records-delete-button"
                  type="button"
                  [disabled]="selectedOrders().size === 0 || deletingOrders()"
                  (click)="requestDeleteSelected()"
                >
                  {{
                    deletingOrders() ? 'Eliminando...' : 'Eliminar (' + selectedOrders().size + ')'
                  }}
                </button>
              </div>
            </div>
            @if (confirmingDelete()) {
              <div class="records-selection-notice" role="group" aria-label="Confirmar eliminación">
                <span>
                  ¿Eliminar {{ selectedOrders().size }} orden(es) seleccionada(s)? Esta acción no se
                  puede deshacer.
                </span>
                <button
                  class="button"
                  type="button"
                  (click)="cancelDeleteSelected()"
                  [disabled]="deletingOrders()"
                >
                  Cancelar
                </button>
                <button
                  class="button records-delete-button"
                  type="button"
                  (click)="deleteSelectedOrders()"
                  [disabled]="deletingOrders()"
                >
                  {{ deletingOrders() ? 'Eliminando...' : 'Confirmar eliminación' }}
                </button>
              </div>
            }
            @if (deleteNotice()) {
              <p class="records-selection-notice" role="status">{{ deleteNotice() }}</p>
            }
            <app-data-table ariaLabel="Listado de órdenes de trabajo">
              <table class="data-table">
                <thead>
                  <tr>
                    <th scope="col">Seleccionar</th>
                    <th scope="col">Orden</th>
                    <th scope="col">Cliente</th>
                    <th scope="col">Empleado asignado</th>
                    <th scope="col">Dispositivo</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Entrega</th>
                  </tr>
                </thead>
                <tbody>
                  @for (order of paginatedOrders; track order.numeroOrden) {
                    <tr [class.row-selected]="selectedOrders().has(order.numeroOrden)">
                      <td>
                        <input
                          class="record-select"
                          type="checkbox"
                          [checked]="selectedOrders().has(order.numeroOrden)"
                          [disabled]="deletingOrders()"
                          [attr.aria-label]="'Seleccionar orden ' + order.numeroOrden"
                          (change)="toggleOrderSelection(order.numeroOrden, $event)"
                        />
                      </td>
                      <td>
                        @if (detailOrderId(order) !== null) {
                          <a [routerLink]="['/ordenes-trabajo', detailOrderId(order)]">
                            {{ order.numeroOrden }}
                          </a>
                        } @else {
                          {{ order.numeroOrden }}
                        }
                        <span class="record-id">{{ order.operaciones.length }} operaciones</span>
                      </td>
                      <td>{{ order.nombreCliente }} · {{ order.numeroCliente }}</td>
                      <td>{{ order.nombreEmpleado }} · {{ order.numeroEmpleado }}</td>
                      <td>
                        {{ order.dispositivo.tipo }} · {{ order.dispositivo.numeroDispositivo }}
                      </td>
                      <td>
                        <span
                          class="status-badge"
                          [class.status-pending]="order.estado === Estado.PENDIENTE"
                          [class.status-progress]="order.estado === Estado.EN_PROCESO"
                          [class.status-completed]="order.estado === Estado.FINALIZADO"
                          [class.status-repaired]="order.estado === Estado.REPARADO"
                          [class.status-delivered]="order.estado === Estado.ENTREGADO"
                          [class.status-cancelled]="order.estado === Estado.CANCELADO"
                        >
                          {{ stateLabel(order.estado) }}
                        </span>
                      </td>
                      <td>{{ order.fechaEntrega }}</td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="7" class="records-state">
                        {{
                          searchQuery().trim()
                            ? 'No hay órdenes que coincidan con la búsqueda.'
                            : 'No hay órdenes de trabajo disponibles.'
                        }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </app-data-table>
            <div class="pagination" aria-label="Paginación de órdenes">
              <span class="pagination-info">
                Mostrando
                {{ filteredOrders.length === 0 ? 0 : startIndex + 1 }}
                -
                {{ Math.min(startIndex + pageSize, filteredOrders.length) }}
                de {{ filteredOrders.length }} órdenes
              </span>
              <div class="pagination-controls">
                <button
                  class="page-button"
                  type="button"
                  aria-label="Página anterior"
                  [disabled]="currentPage() === 0"
                  (click)="previousPage()"
                ></button>
                <span class="page-number" aria-live="polite">
                  {{ filteredOrders.length === 0 ? 0 : currentPage() + 1 }} de {{ totalPages }}
                </span>
                <button
                  class="page-button"
                  type="button"
                  aria-label="Página siguiente"
                  [disabled]="currentPage() >= totalPages - 1"
                  (click)="nextPage()"
                ></button>
              </div>
            </div>
          </section>
        }
      </main>
    </app-workspace-layout>
  `,
})
export class OrdenesTrabajoPage implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listOrders = inject(ListOrdenesTrabajoUseCase);
  private readonly deleteOrder = inject(DeleteOrdenTrabajoUseCase);

  readonly profile = this.session.profile;
  readonly Math = Math;
  readonly orders = signal<OrdenTrabajo[]>([]);
  readonly selectedOrders = signal<Set<string>>(new Set());
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly deletingOrders = signal(false);
  readonly currentPage = signal(0);
  readonly pageSize = 4;
  readonly confirmingDelete = signal(false);
  readonly error = signal('');
  readonly deleteNotice = signal('');
  readonly Estado = Estado;

  countByState(state: Estado): number {
    return this.orders().filter((order) => order.estado === state).length;
  }

  detailOrderId(order: OrdenTrabajo): number | null {
    if (order.id !== undefined) {
      return order.id;
    }

    return (
      order.operaciones.find(
        (operation) =>
          Number.isSafeInteger(operation.ordenTrabajoId) && operation.ordenTrabajoId > 0,
      )?.ordenTrabajoId ?? null
    );
  }

  get filteredOrders(): OrdenTrabajo[] {
    const query = this.normalizeSearch(this.searchQuery());
    if (!query) return this.orders();

    return this.orders().filter((order) =>
      this.normalizeSearch(
        [
          order.numeroOrden,
          order.descripcion,
          order.estado,
          order.nombreCliente,
          order.numeroCliente,
          order.nombreEmpleado,
          order.numeroEmpleado,
          order.dispositivo.numeroDispositivo,
          order.dispositivo.tipo,
          ...order.operaciones.flatMap((operation) => [
            operation.numeroOperacion,
            operation.descripcion,
          ]),
        ].join(' '),
      ).includes(query),
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredOrders.length / this.pageSize);
  }

  get startIndex(): number {
    return this.currentPage() * this.pageSize;
  }

  get paginatedOrders(): OrdenTrabajo[] {
    return this.filteredOrders.slice(this.startIndex, this.startIndex + this.pageSize);
  }

  private normalizeSearch(value: string): string {
    return value
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase();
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

  toggleOrderSelection(numeroOrden: string, event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLInputElement)) return;

    this.deleteNotice.set('');
    this.confirmingDelete.set(false);
    const selected = new Set(this.selectedOrders());
    if (target.checked) selected.add(numeroOrden);
    else selected.delete(numeroOrden);
    this.selectedOrders.set(selected);
  }

  requestDeleteSelected(): void {
    if (this.selectedOrders().size === 0 || this.deletingOrders()) return;

    const selected = this.orders().filter((order) => this.selectedOrders().has(order.numeroOrden));
    if (
      selected.some((order) => {
        const id = this.detailOrderId(order);
        return id === null || !Number.isSafeInteger(id) || id <= 0;
      })
    ) {
      this.deleteNotice.set(
        'No se pueden eliminar todas las órdenes seleccionadas: falta el ID numérico de alguna orden.',
      );
      return;
    }

    this.deleteNotice.set('');
    this.confirmingDelete.set(true);
  }

  cancelDeleteSelected(): void {
    if (this.deletingOrders()) return;
    this.confirmingDelete.set(false);
  }

  async deleteSelectedOrders(): Promise<void> {
    if (!this.confirmingDelete() || this.deletingOrders()) return;

    const selected = this.orders()
      .filter((order) => this.selectedOrders().has(order.numeroOrden))
      .map((order) => ({ numeroOrden: order.numeroOrden, id: this.detailOrderId(order) }));
    if (
      selected.length === 0 ||
      selected.some(
        (order) => order.id === null || !Number.isSafeInteger(order.id) || order.id <= 0,
      )
    ) {
      this.confirmingDelete.set(false);
      this.deleteNotice.set('No se pudieron eliminar las órdenes: falta un ID numérico válido.');
      return;
    }

    const selectedWithIds: Array<{ numeroOrden: string; id: number }> = [];
    for (const order of selected) {
      if (order.id === null || !Number.isSafeInteger(order.id) || order.id <= 0) continue;
      selectedWithIds.push({ numeroOrden: order.numeroOrden, id: order.id });
    }

    this.deletingOrders.set(true);
    this.deleteNotice.set('');
    try {
      const results = await Promise.allSettled(
        selectedWithIds.map((order) => firstValueFrom(this.deleteOrder.execute(order.id))),
      );
      const deletedNumbers = new Set(
        selectedWithIds
          .filter((_, index) => results[index]?.status === 'fulfilled')
          .map((order) => order.numeroOrden),
      );
      const failedResult = results.find((result) => result.status === 'rejected');

      this.orders.update((orders) =>
        orders.filter((order) => !deletedNumbers.has(order.numeroOrden)),
      );
      this.currentPage.update((page) => Math.min(page, Math.max(0, this.totalPages - 1)));
      this.selectedOrders.update(
        (orders) => new Set([...orders].filter((numero) => !deletedNumbers.has(numero))),
      );
      this.confirmingDelete.set(false);

      if (failedResult?.status === 'rejected') {
        const reason = failedResult.reason;
        const message = reason instanceof Error ? reason.message : 'Error del servidor.';
        this.deleteNotice.set(
          `${deletedNumbers.size} orden(es) eliminada(s); ${results.length - deletedNumbers.size} no se pudieron eliminar. ${message}`,
        );
      } else {
        this.deleteNotice.set(`${deletedNumbers.size} orden(es) eliminada(s) correctamente.`);
      }
    } catch (error: unknown) {
      this.deleteNotice.set(
        error instanceof Error ? error.message : 'No se pudieron eliminar las órdenes.',
      );
    } finally {
      this.deletingOrders.set(false);
    }
  }

  get isAdmin(): boolean {
    return this.session.role() === UserRole.ADMIN;
  }

  get dashboardRoute(): string {
    return this.isAdmin ? '/admin/dashboard' : '/employee/dashboard';
  }

  get roleLabel(): string {
    return this.isAdmin ? 'Administrador' : 'Empleado';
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

  ngOnInit(): void {
    this.loadOrders();
  }

  async loadOrders(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.orders.set(await firstValueFrom(this.listOrders.execute()));
      this.currentPage.set(0);
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudieron cargar las órdenes de trabajo.',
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
