import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListClientesUseCase } from '../../../application/use-cases/clientes/list-clientes.use-case';
import { Cliente } from '../../../domain/entities/cliente';
import { UserRole } from '../../../domain/enums/user-role';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [RouterLink, WorkspaceLayoutComponent],
  styles: [
    `
    `,
  ],
  template: `
    <app-workspace-layout>
        <main class="dashboard-content">
          <div>
            <span class="eyebrow">GESTIÓN DE CLIENTES</span>
          </div>
          <div class="dashboard-title-row">
            <div>
              <h1>Clientes</h1>
              <p>Consulta y busca los clientes registrados en Bitcare.</p>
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
                <div class="records-toolbar-actions">
                  <button
                    class="button records-delete-button"
                    type="button"
                    [disabled]="selectedClients().size === 0"
                    (click)="notifyDeleteUnavailable()"
                  >
                    Eliminar ({{ selectedClients().size }})
                  </button>
                </div>
              </div>
              @if (deleteNotice()) {
                <p class="records-selection-notice" role="status">{{ deleteNotice() }}</p>
              }
              <div class="records-table-scroll">
                <table class="records-table">
                  <thead>
                    <tr>
                      <th scope="col">Seleccionar</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Número cliente</th>
                      <th scope="col">Email</th>
                      <th scope="col">Dispositivos</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (client of filteredClients; track client.numeroCliente) {
                      <tr [class.row-selected]="selectedClients().has(client.numeroCliente)">
                        <td>
                          <input
                            class="record-select"
                            type="checkbox"
                            [checked]="selectedClients().has(client.numeroCliente)"
                            [attr.aria-label]="'Seleccionar cliente ' + client.numeroCliente"
                            (change)="toggleClientSelection(client.numeroCliente)"
                          />
                        </td>
                        <td>
                          @if (detailClientId(client); as clientId) {
                            <a [routerLink]="['/clientes/listaclientes', clientId]">
                              <strong>{{ client.nombre }} {{ client.apellidos }}</strong>
                            </a>
                          } @else {
                            <strong>{{ client.nombre }} {{ client.apellidos }}</strong>
                          }
                        </td>
                        <td>{{ client.numeroCliente }}</td>
                        <td>{{ client.email || '—' }}</td>
                        <td>{{ client.dispositivos?.length ?? 0 }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="5" class="records-state">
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
    </app-workspace-layout>
  `,
})
export class ClientesPage implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listClientes = inject(ListClientesUseCase);

  readonly profile = this.session.profile;
  readonly clients = signal<Cliente[]>([]);
  readonly selectedClients = signal<Set<string>>(new Set());
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  readonly deleteNotice = signal('');

  get isAdmin(): boolean {
    return this.session.role() === UserRole.ADMIN;
  }

  ngOnInit(): void {
    this.loadClients();
  }

  detailClientId(client: Cliente): number | null {
    const id = client.id;
    return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null;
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

  toggleClientSelection(numeroCliente: string): void {
    this.deleteNotice.set('');
    const selected = new Set(this.selectedClients());
    if (selected.has(numeroCliente)) selected.delete(numeroCliente);
    else selected.add(numeroCliente);
    this.selectedClients.set(selected);
  }

  notifyDeleteUnavailable(): void {
    this.deleteNotice.set('La eliminación requiere configurar el endpoint DELETE del backend.');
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
