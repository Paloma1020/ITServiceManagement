import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListOrdenesTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/list-ordenes-trabajo.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import { UserRole } from '../../../domain/enums/user-role';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  styles: [
    `
      .order-detail-card {
        margin-top: 1.25rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.875rem;
        background: var(--color-surface, #fff);
      }

      .order-detail-section + .order-detail-section {
        margin-top: 1.25rem;
        padding-top: 1.25rem;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .order-detail-card h2 {
        margin: 0 0 1rem;
      }

      .order-detail-card dl {
        display: grid;
        grid-template-columns: minmax(7rem, auto) 1fr;
        gap: 0.75rem 1rem;
        margin: 0;
      }

      .order-detail-card dt {
        color: var(--color-text-muted, #6b7280);
      }

      .order-detail-card dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      .order-operation {
        padding: 1rem 0;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .order-operation:first-of-type {
        border-top: 0;
      }

      .order-operation h3 {
        margin: 0 0 0.5rem;
      }

      .order-operation p {
        margin: 0.35rem 0;
      }

      .order-back-link {
        display: inline-block;
        margin-bottom: 1rem;
      }
    `,
  ],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/"
          ><span class="brand-mark">b</span><span>bitcare</span></a
        >
        <div class="workspace-label">ESPACIO DE TRABAJO</div>
        <nav class="dashboard-nav" aria-label="Navegación principal">
          <a
            class="nav-link"
            [routerLink]="dashboardRoute"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
            <span>◫</span>
            Dashboard
          </a>
          <a
            class="nav-link"
            routerLink="/ordenes-trabajo"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: false }"
            ariaCurrentWhenActive="page"
          >
            <span>▤</span>
            Órdenes de trabajo
          </a>
          @if (isAdmin) {
            <a class="nav-link" routerLink="/empleados/listaempleados">
              <span>♙</span>
              Empleados
            </a>
          }
          <a class="nav-link" routerLink="/clientes/listaclientes">
            <span>◎</span>
            Clientes
          </a>
        </nav>
        <div class="sidebar-bottom"><span class="sidebar-note">Tu cuidado, conectado.</span></div>
      </aside>

      <section class="dashboard-main">
        <header class="dashboard-header">
          <div class="user-menu">
            <div class="user-meta">
              <strong
                >{{ profile()?.nombre ?? 'Sesión activa' }} {{ profile()?.apellidos ?? '' }}</strong
              >
              <span>{{ profile()?.email ?? roleLabel }}</span>
            </div>
            <div class="user-avatar" aria-hidden="true">
              {{ profile()?.nombre?.slice(0, 1) ?? roleLabel.slice(0, 1) }}
            </div>
          </div>
          <button
            class="logout-button"
            type="button"
            (click)="logout()"
            [disabled]="logoutLoading()"
          >
            {{ logoutLoading() ? 'Cerrando sesión…' : 'Cerrar sesión' }}
          </button>
        </header>

        <main class="dashboard-content">
          @if (numeroOrden) {
            <a class="order-back-link" routerLink="/ordenes-trabajo">← Volver a órdenes</a>
          }
          <span class="eyebrow">GESTIÓN DE OPERACIONES</span>
          <div class="dashboard-title-row">
            <div>
              <h1>{{ numeroOrden ? 'Orden de trabajo' : 'Órdenes de trabajo' }}</h1>
              <p>
                {{
                  numeroOrden
                    ? 'Consulta el detalle, el empleado asignado y las operaciones.'
                    : 'Consulta las órdenes de trabajo disponibles para tu perfil.'
                }}
              </p>
            </div>
            <span class="welcome-icon" aria-hidden="true">▤</span>
          </div>

          @if (error()) {
            <div class="notice notice-error records-error" role="alert">
              <span>{{ error() }}</span>
              <button type="button" class="records-retry" (click)="loadOrders()">Reintentar</button>
            </div>
          } @else if (loading()) {
            <p class="records-state" role="status">Cargando órdenes de trabajo…</p>
          } @else if (numeroOrden) {
            @if (selectedOrder; as order) {
              <article class="order-detail-card" aria-label="Detalle de la orden de trabajo">
                <section class="order-detail-section" aria-labelledby="order-info-title">
                  <h2 id="order-info-title">Orden {{ order.numeroOrden }}</h2>
                  <dl>
                    <dt>Descripción</dt>
                    <dd>{{ order.descripcion }}</dd>
                    <dt>Estado</dt>
                    <dd>{{ order.estado }}</dd>
                    <dt>Fecha de entrega</dt>
                    <dd>{{ order.fechaEntrega }}</dd>
                    <dt>Cliente</dt>
                    <dd>{{ order.nombreCliente }} · {{ order.numeroCliente }}</dd>
                  </dl>
                </section>
                <section class="order-detail-section" aria-labelledby="assigned-employee-title">
                  <h2 id="assigned-employee-title">Empleado asignado</h2>
                  <dl>
                    <dt>Nombre</dt>
                    <dd>{{ order.nombreEmpleado }}</dd>
                    <dt>Número de empleado</dt>
                    <dd>{{ order.numeroEmpleado }}</dd>
                  </dl>
                </section>
                <section class="order-detail-section" aria-labelledby="device-title">
                  <h2 id="device-title">Dispositivo</h2>
                  <dl>
                    <dt>Número</dt>
                    <dd>{{ order.dispositivo.numeroDispositivo }}</dd>
                    <dt>Tipo</dt>
                    <dd>{{ order.dispositivo.tipo }}</dd>
                    <dt>Marca / modelo</dt>
                    <dd>
                      {{ order.dispositivo.marca || '—' }} /
                      {{ order.dispositivo.modelo || '—' }}
                    </dd>
                    <dt>Número de serie</dt>
                    <dd>{{ order.dispositivo.numSerie || '—' }}</dd>
                    <dt>Fecha de registro</dt>
                    <dd>{{ order.dispositivo.fechaRegistro }}</dd>
                    <dt>Descripción</dt>
                    <dd>{{ order.dispositivo.descripcion || '—' }}</dd>
                  </dl>
                </section>
                <section class="order-detail-section" aria-labelledby="operations-title">
                  <h2 id="operations-title">Operaciones ({{ order.operaciones.length }})</h2>
                  @for (operation of order.operaciones; track operation.numeroOperacion) {
                    <article class="order-operation">
                      <h3>Operación {{ operation.numeroOperacion }}</h3>
                      <p>{{ operation.descripcion }}</p>
                      <p>
                        Estado: {{ operation.estado }} · Empleado:
                        {{ operation.nombreEmpleado }} ({{ operation.numeroEmpleado }})
                      </p>
                      <p>Orden relacionada: {{ operation.numeroOrden }}</p>
                    </article>
                  } @empty {
                    <p class="records-state">Esta orden todavía no tiene operaciones.</p>
                  }
                </section>
              </article>
            } @else {
              <section class="records-card">
                <p class="records-state">No se encontró la orden {{ numeroOrden }}.</p>
              </section>
            }
          } @else {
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
              </div>
              <div class="records-table-scroll">
                <table class="records-table">
                  <thead>
                    <tr>
                      <th scope="col">Orden</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Empleado asignado</th>
                      <th scope="col">Dispositivo</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Entrega</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (order of filteredOrders; track order.numeroOrden) {
                      <tr>
                        <td>
                          <a [routerLink]="['/ordenes-trabajo', order.numeroOrden]">
                            {{ order.numeroOrden }}
                          </a>
                          <span class="record-id">{{ order.operaciones.length }} operaciones</span>
                        </td>
                        <td>{{ order.nombreCliente }} · {{ order.numeroCliente }}</td>
                        <td>{{ order.nombreEmpleado }} · {{ order.numeroEmpleado }}</td>
                        <td>
                          {{ order.dispositivo.tipo }} · {{ order.dispositivo.numeroDispositivo }}
                        </td>
                        <td>{{ order.estado }}</td>
                        <td>{{ order.fechaEntrega }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="6" class="records-state">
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
              </div>
            </section>
          }
        </main>
      </section>
    </div>
  `,
})
export class OrdenesTrabajoPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listOrders = inject(ListOrdenesTrabajoUseCase);

  readonly profile = this.session.profile;
  readonly orders = signal<OrdenTrabajo[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  get numeroOrden(): string | null {
    return this.route.snapshot.paramMap.get('numeroOrden');
  }

  get selectedOrder(): OrdenTrabajo | undefined {
    return this.orders().find((order) => order.numeroOrden === this.numeroOrden);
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

  private normalizeSearch(value: string): string {
    return value
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase();
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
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

  ngOnInit(): void {
    this.loadOrders();
  }

  async loadOrders(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.orders.set(await firstValueFrom(this.listOrders.execute()));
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
