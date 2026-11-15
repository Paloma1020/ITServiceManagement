import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListClientesUseCase } from '../../../application/use-cases/clientes/list-clientes.use-case';
import { Cliente } from '../../../domain/entities/cliente';
import { UserRole } from '../../../domain/enums/user-role';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  styles: [
    `
      .record-detail {
        margin-top: 1.25rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.875rem;
        background: var(--color-surface, #fff);
      }

      .record-detail-section + .record-detail-section {
        margin-top: 1.25rem;
        padding-top: 1.25rem;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .record-detail-section h2 {
        margin: 0 0 1rem;
      }

      .record-detail-section dl {
        display: grid;
        grid-template-columns: minmax(8rem, auto) 1fr;
        gap: 0.75rem 1rem;
        margin: 0;
      }

      .record-detail-section dt {
        color: var(--color-text-muted, #6b7280);
      }

      .record-detail-section dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      .record-detail-item {
        padding: 1rem 0;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .record-detail-item:first-of-type {
        border-top: 0;
      }

      .record-back-link {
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
            routerLink="/empleados/listaempleados"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
            <span>♙</span>
            Empleados
          </a>
          <a class="nav-link" routerLink="/ordenes-trabajo">
            <span>▤</span>
            Órdenes de trabajo
          </a>
          <a
            class="nav-link"
            routerLink="/clientes/listaclientes"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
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
          @if (numeroCliente) {
            <a class="record-back-link" routerLink="/clientes/listaclientes">← Volver a clientes</a>
          }
          <span class="eyebrow">GESTIÓN DE CLIENTES</span>
          <div class="dashboard-title-row">
            <div>
              <h1>{{ numeroCliente ? 'Detalle del cliente' : 'Clientes' }}</h1>
              <p>
                {{
                  numeroCliente
                    ? 'Consulta la información del cliente y sus dispositivos asociados.'
                    : 'Consulta y busca los clientes registrados en Bitcare.'
                }}
              </p>
            </div>
            <span class="welcome-icon" aria-hidden="true">◎</span>
          </div>

          @if (error()) {
            <div class="notice notice-error records-error" role="alert">
              <span>{{ error() }}</span>
              <button type="button" class="records-retry" (click)="loadClients()">
                Reintentar
              </button>
            </div>
          } @else if (loading()) {
            <p class="records-state" role="status">Cargando clientes…</p>
          } @else if (numeroCliente) {
            @if (selectedClient; as client) {
              <article class="record-detail" aria-label="Información del cliente">
                <section class="record-detail-section" aria-labelledby="client-info-title">
                  <h2 id="client-info-title">{{ client.nombre }} {{ client.apellidos }}</h2>
                  <dl>
                    <dt>Número de cliente</dt>
                    <dd>{{ client.numeroCliente }}</dd>
                    <dt>Email</dt>
                    <dd>{{ client.email || '—' }}</dd>
                    <dt>Fecha de nacimiento</dt>
                    <dd>{{ client.fechaNacimiento }}</dd>
                    <dt>Teléfono</dt>
                    <dd>{{ client.telefono || '—' }}</dd>
                    <dt>Teléfono empresa</dt>
                    <dd>{{ client.telefonoEmpresa || '—' }}</dd>
                    <dt>Dirección</dt>
                    <dd>{{ client.direccion || '—' }}</dd>
                  </dl>
                </section>
                <section class="record-detail-section" aria-labelledby="client-devices-title">
                  <h2 id="client-devices-title">
                    Dispositivos ({{ client.dispositivos?.length ?? 0 }})
                  </h2>
                  @for (
                    device of client.dispositivos ?? [];
                    track device.numeroDispositivo
                  ) {
                    <article class="record-detail-item">
                      <h3>{{ device.tipo }} · {{ device.numeroDispositivo }}</h3>
                      <dl>
                        <dt>Marca</dt>
                        <dd>{{ device.marca || '—' }}</dd>
                        <dt>Modelo</dt>
                        <dd>{{ device.modelo || '—' }}</dd>
                        <dt>Número de serie</dt>
                        <dd>{{ device.numSerie || '—' }}</dd>
                        <dt>Fecha de registro</dt>
                        <dd>{{ device.fechaRegistro }}</dd>
                        <dt>Descripción</dt>
                        <dd>{{ device.descripcion || '—' }}</dd>
                      </dl>
                    </article>
                  } @empty {
                    <p class="records-state">Este cliente no tiene dispositivos asociados.</p>
                  }
                </section>
              </article>
            } @else {
              <section class="records-card">
                <p class="records-state">No se encontró el cliente {{ numeroCliente }}.</p>
              </section>
            }
          } @else {
            <section class="records-card" aria-labelledby="clients-table-title">
              <div class="records-toolbar">
                <div>
                  <h2 id="clients-table-title">Listado de clientes</h2>
                  <p>{{ filteredClients.length }} de {{ clients().length }} clientes</p>
                </div>
                <label class="records-search">
                  <span aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    placeholder="Buscar por nombre"
                    aria-label="Buscar clientes por nombre"
                    [value]="searchQuery()"
                    (input)="updateSearch($event)"
                  />
                </label>
              </div>
              <div class="records-table-scroll">
                <table class="records-table">
                  <thead>
                    <tr>
                      <th scope="col">Cliente</th>
                      <th scope="col">Número cliente</th>
                      <th scope="col">Email</th>
                      <th scope="col">Dispositivos</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (client of filteredClients; track client.numeroCliente) {
                      <tr>
                        <td>
                          <a [routerLink]="['/clientes/listaclientes', client.numeroCliente]">
                            <strong>{{ client.nombre }} {{ client.apellidos }}</strong>
                          </a>
                        </td>
                        <td>{{ client.numeroCliente }}</td>
                        <td>{{ client.email || '—' }}</td>
                        <td>{{ client.dispositivos?.length ?? 0 }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="4" class="records-state">
                          {{
                            searchQuery().trim()
                              ? 'No hay clientes que coincidan con la búsqueda.'
                              : 'Todavía no hay clientes registrados.'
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
export class ClientesPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listClientes = inject(ListClientesUseCase);

  readonly profile = this.session.profile;
  readonly clients = signal<Cliente[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  get numeroCliente(): string | null {
    return this.route.snapshot.paramMap.get('numeroCliente');
  }

  get selectedClient(): Cliente | undefined {
    return this.clients().find((client) => client.numeroCliente === this.numeroCliente);
  }

  ngOnInit(): void {
    this.loadClients();
  }

  get filteredClients(): Cliente[] {
    const query = this.normalizeSearch(this.searchQuery());
    if (!query) return this.clients();
    return this.clients().filter((client) =>
      this.normalizeSearch(`${client.nombre} ${client.apellidos}`).includes(query),
    );
  }

  private normalizeSearch(value: string): string {
    return value
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase();
  }

  get roleLabel(): string {
    return this.session.role() === UserRole.ADMIN ? 'Administrador' : 'Empleado';
  }

  get dashboardRoute(): string[] {
    return this.session.role() === UserRole.ADMIN ? ['/admin/dashboard'] : ['/employee/dashboard'];
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  async loadClients(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.clients.set(await firstValueFrom(this.listClientes.execute()));
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cargar el listado de clientes.',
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
