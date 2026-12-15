import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ListOrdenesTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/list-ordenes-trabajo.use-case';
import { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import { Estado } from '../../../domain/enums/estado';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-admin-resumen',
  standalone: true,
  imports: [DataTableComponent],
  template: `
    <section class="admin-resumen">
      <!-- TARJETAS DE RESUMEN -->
      <section class="summary-grid" aria-label="Resumen de órdenes">
        <article class="summary-card">
          <div>
            <span class="summary-title">Órdenes Totales</span>
            <strong>{{ totalOrders() }}</strong>
            <span class="summary-description">Totales</span>
          </div>
          <div class="summary-icon total-icon">▤</div>
        </article>

        <article class="summary-card">
          <div>
            <span class="summary-title">Completadas</span>
            <strong>{{ completedOrders() }}</strong>
            <span class="summary-description">Completadas</span>
          </div>
          <div class="summary-icon completed-icon">✓</div>
        </article>

        <article class="summary-card">
          <div>
            <span class="summary-title">En Curso</span>
            <strong>{{ inProgressOrders() }}</strong>
            <span class="summary-description">En proceso</span>
          </div>
          <div class="summary-icon progress-icon">◷</div>
        </article>
      </section>

      <!-- TABLA DE ÓRDENES -->
      <section class="orders-card">
        <div class="orders-header">
          <h2>Tabla de Órdenes de Trabajo Recientes</h2>

          <div class="filters">
            <label class="filter-chip">
              <input
                type="search"
                placeholder="Buscar ID de orden..."
                [value]="searchQuery()"
                (input)="updateSearch($event)"
              />
              <span>⌕</span>
            </label>

            <label class="filter-chip">
              <span class="filter-label">Cliente</span>
              <select [value]="clientFilter()" (change)="updateClientFilter($event)">
                <option value="">Todos los clientes</option>
                @for (client of clients(); track client) {
                  <option [value]="client">{{ client }}</option>
                }
              </select>
            </label>

            <label class="filter-chip">
              <span class="filter-label">Estado</span>
              <select [value]="statusFilter()" (change)="updateStatusFilter($event)">
                <option value="">Todos los estados</option>
                <option [value]="Estado.PENDIENTE">Pendiente</option>
                <option [value]="Estado.EN_PROCESO">En curso</option>
                <option [value]="Estado.FINALIZADO">Finalizada</option>
                <option [value]="Estado.REPARADO">Reparada</option>
                <option [value]="Estado.ENTREGADO">Entregada</option>
                <option [value]="Estado.CANCELADO">Cancelada</option>
              </select>
            </label>

            <button class="clear-filters" (click)="clearFilters()">Limpiar filtros</button>
          </div>
        </div>

        @if (loading()) {
          <div class="table-state">Cargando órdenes de trabajo...</div>
        } @else if (error()) {
          <div class="table-state error-state" role="alert">
            {{ error() }}
            <button (click)="loadOrders()">Reintentar</button>
          </div>
        } @else {
          <app-data-table ariaLabel="Órdenes de trabajo recientes">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Cliente</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Fecha Entrega</th>
                  <th>Asignado</th>
                </tr>
              </thead>

              <tbody>
                @for (order of paginatedOrders(); track order.numeroOrden) {
                  <tr>
                    <td class="order-id">
                      {{ order.numeroOrden }}
                    </td>

                    <td>
                      {{ order.nombreCliente }}
                    </td>

                    <td class="description-cell">
                      {{ order.descripcion || 'Sin descripción' }}
                    </td>

                    <td>
                      <span
                        class="status-badge"
                        [class.status-completed]="order.estado === Estado.FINALIZADO"
                        [class.status-progress]="order.estado === Estado.EN_PROCESO"
                        [class.status-pending]="order.estado === Estado.PENDIENTE"
                        [class.status-repaired]="order.estado === Estado.REPARADO"
                        [class.status-delivered]="order.estado === Estado.ENTREGADO"
                        [class.status-cancelled]="order.estado === Estado.CANCELADO"
                        [class.status-default]="!isKnownStatus(order.estado)"
                      >
                        {{ statusLabel(order.estado) }}
                      </span>
                    </td>

                    <td>
                      {{ order.fechaEntrega || 'Sin fecha' }}
                    </td>

                    <td>
                      {{ order.nombreEmpleado || 'Sin asignar' }}
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="empty-state">No se encontraron órdenes de trabajo.</td>
                  </tr>
                }
              </tbody>
            </table>
          </app-data-table>

          <!-- PAGINACIÓN -->
          <div class="pagination">
            <span class="pagination-info">
              Mostrando
              {{ filteredOrders().length === 0 ? 0 : startIndex() + 1 }}
              -
              {{ Math.min(startIndex() + pageSize, filteredOrders().length) }}
              de {{ filteredOrders().length }} órdenes
            </span>

            <div class="pagination-controls">
              <button
                class="page-button"
                aria-label="Página anterior"
                [disabled]="currentPage() === 0"
                (click)="previousPage()"
              >
                ‹
              </button>

              <span class="page-number">
                {{ currentPage() + 1 }}
              </span>

              <button
                class="page-button"
                aria-label="Página siguiente"
                [disabled]="currentPage() >= totalPages() - 1"
                (click)="nextPage()"
              >
                ›
              </button>
            </div>
          </div>
        }
      </section>
    </section>
  `,

  styles: [
    `
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        color: var(--color-ink);
      }

      .admin-resumen {
        width: 100%;
      }

      /* TARJETAS */

      .summary-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1.25rem;
        margin-bottom: 1.5rem;
      }

      .summary-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 145px;
        padding: 1.5rem;
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: 14px;
        box-shadow: var(--shadow-card);
      }

      .summary-card > div:first-child {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }

      .summary-title {
        font-size: 1.15rem;
        font-weight: 600;
        color: var(--color-ink);
      }

      .summary-card strong {
        font-size: 2.4rem;
        font-weight: 700;
        color: var(--color-ink);
        line-height: 1.2;
      }

      .summary-description {
        font-size: 1rem;
        color: var(--color-muted);
      }

      .summary-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 45px;
        height: 45px;
        border-radius: 12px;
        font-size: 1.5rem;
        font-weight: 700;
      }

      .total-icon {
        color: #3478c8;
        background: #eaf2fb;
      }

      .completed-icon {
        color: #23947b;
        background: #e7f4f1;
      }

      .progress-icon {
        color: #e39d4d;
        background: #fdf2e5;
      }

      /* TABLA */

      .orders-card {
        overflow: hidden;
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: 14px;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.04);
      }

      .orders-header {
        padding: 1.5rem;
        border-bottom: 1px solid var(--color-border);
      }

      .orders-header h2 {
        margin: 0 0 1.25rem;
        color: var(--color-ink);
        font-size: 1.5rem;
        font-weight: 650;
      }

      .filters {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .filter-chip {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-height: 40px;
        padding: 0 0.85rem;
        border: 1px solid var(--color-border);
        border-radius: 30px;
        background: var(--color-background);
        color: var(--color-muted);
      }

      .filter-chip input {
        width: 155px;
        border: none;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }

      .filter-chip select {
        max-width: 150px;
        border: none;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }

      .filter-label {
        font-size: 0.9rem;
        color: var(--color-muted);
      }

      .clear-filters {
        border: none;
        background: transparent;
        color: var(--color-muted);
        font-size: 0.95rem;
        cursor: pointer;
      }

      .clear-filters:hover {
        color: var(--color-primary);
      }

      .order-id {
        font-weight: 600;
        color: var(--color-ink) !important;
      }

      .description-cell {
        min-width: 180px;
        max-width: 260px;
        line-height: 1.5;
      }

      /* ESTADOS */

      .status-badge {
        display: inline-flex;
        align-items: center;
        padding: 0.4rem 0.8rem;
        border-radius: 30px;
        font-size: 0.85rem;
        font-weight: 600;
        white-space: nowrap;
      }

      .status-completed {
        color: #23947b;
        background: #e7f4f1;
      }

      .status-progress {
        color: #e39d4d;
        background: #fdf2e5;
      }

      .status-pending {
        color: #7186a6;
        background: #edf1f7;
      }

      .status-repaired {
        color: #7656b5;
        background: #f0ecf8;
      }

      .status-delivered {
        color: #3478c8;
        background: #eaf2fb;
      }

      .status-cancelled {
        color: #c94f6d;
        background: #fbeff3;
      }

      .status-default {
        color: var(--color-muted);
        background: var(--color-background-soft);
      }

      /* PAGINACIÓN */

      .table-state,
      .empty-state {
        padding: 2rem;
        text-align: center;
        color: var(--color-muted);
      }

      .error-state {
        color: var(--color-danger);
      }

      .error-state button {
        margin-left: 0.75rem;
        padding: 0.5rem 0.8rem;
        border: 1px solid var(--color-danger);
        border-radius: 6px;
        background: white;
        cursor: pointer;
      }

      /* RESPONSIVE */

      @media (max-width: 900px) {
        .summary-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 600px) {
        .summary-grid {
          grid-template-columns: 1fr;
          gap: 0.75rem;
        }

        .summary-card {
          min-height: 110px;
        }

        .orders-header {
          padding: 1rem;
        }

        .orders-header h2 {
          font-size: 1.2rem;
        }

        .filters {
          align-items: stretch;
        }

        .filter-chip {
          width: 100%;
          justify-content: space-between;
        }

        .filter-chip input,
        .filter-chip select {
          flex: 1;
          width: auto;
          max-width: none;
        }

        .pagination {
          flex-wrap: wrap;
        }
      }
    `,
  ],
})
export class AdminResumenComponent implements OnInit {
  private readonly listOrders = inject(ListOrdenesTrabajoUseCase);

  readonly Estado = Estado;
  readonly Math = Math;

  readonly orders = signal<OrdenTrabajo[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly searchQuery = signal('');
  readonly clientFilter = signal('');
  readonly statusFilter = signal('');

  readonly currentPage = signal(0);
  readonly pageSize = 4;

  // Órdenes totales
  readonly totalOrders = computed(() => this.orders().length);

  // Órdenes completadas
  readonly completedOrders = computed(
    () => this.orders().filter((order) => this.isCompleted(order.estado)).length,
  );

  // Órdenes en proceso
  readonly inProgressOrders = computed(
    () => this.orders().filter((order) => order.estado === Estado.EN_PROCESO).length,
  );

  // Clientes disponibles
  readonly clients = computed(() =>
    [
      ...new Set(
        this.orders()
          .map((order) => order.nombreCliente)
          .filter((name): name is string => !!name),
      ),
    ].sort(),
  );

  // Filtrado de órdenes
  readonly filteredOrders = computed(() => {
    const query = this.normalize(this.searchQuery());
    const client = this.clientFilter();
    const status = this.statusFilter();

    return this.orders().filter((order) => {
      const matchesSearch =
        !query ||
        this.normalize(
          [order.numeroOrden, order.nombreCliente, order.descripcion, order.nombreEmpleado].join(
            ' ',
          ),
        ).includes(query);

      const matchesClient = !client || order.nombreCliente === client;
      const matchesStatus = !status || order.estado === status;

      return matchesSearch && matchesClient && matchesStatus;
    });
  });

  // Páginas
  readonly totalPages = computed(() => Math.ceil(this.filteredOrders().length / this.pageSize));

  readonly startIndex = computed(() => this.currentPage() * this.pageSize);

  readonly paginatedOrders = computed(() =>
    this.filteredOrders().slice(this.startIndex(), this.startIndex() + this.pageSize),
  );

  ngOnInit(): void {
    this.loadOrders();
  }

  async loadOrders(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const orders = await firstValueFrom(this.listOrders.execute());
      this.orders.set(orders);
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudieron cargar las órdenes de trabajo.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  isCompleted(state: Estado): boolean {
    return [Estado.FINALIZADO, Estado.REPARADO, Estado.ENTREGADO].includes(state);
  }

  isKnownStatus(state: Estado): boolean {
    return Object.values(Estado).includes(state);
  }

  statusLabel(state: Estado): string {
    const labels: Record<string, string> = {
      [Estado.PENDIENTE]: 'Pendiente',
      [Estado.EN_PROCESO]: 'En curso',
      [Estado.FINALIZADO]: 'Finalizada',
      [Estado.REPARADO]: 'Reparada',
      [Estado.ENTREGADO]: 'Entregada',
      [Estado.CANCELADO]: 'Cancelada',
    };

    return labels[state] ?? String(state);
  }

  normalize(value: string): string {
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

  updateClientFilter(event: Event): void {
    this.clientFilter.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(0);
  }

  updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(0);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.clientFilter.set('');
    this.statusFilter.set('');
    this.currentPage.set(0);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(0, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(this.totalPages() - 1, page + 1));
  }
}
