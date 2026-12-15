import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { DeleteClienteUseCase } from '../../../application/use-cases/clientes/delete-cliente.use-case';
import { ListClientesUseCase } from '../../../application/use-cases/clientes/list-clientes.use-case';
import { Cliente } from '../../../domain/entities/cliente';
import { UserRole } from '../../../domain/enums/user-role';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [RouterLink, DataTableComponent, WorkspaceLayoutComponent],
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
        </div>
        @if (error()) {
          <div class="notice notice-error records-error" role="alert">
            <span>{{ error() }}</span>
            <button type="button" class="records-retry" (click)="loadClients()">Reintentar</button>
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
                <a class="button button-primary" routerLink="/clientes/crear">Añadir cliente</a>
                <button
                  class="button records-delete-button"
                  type="button"
                  [disabled]="selectedClients().size === 0 || deletingClients()"
                  (click)="requestDeleteSelected()"
                >
                  {{
                    deletingClients()
                      ? 'Eliminando...'
                      : 'Eliminar (' + selectedClients().size + ')'
                  }}
                </button>
              </div>
            </div>
            @if (confirmingDelete()) {
              <div class="records-selection-notice" role="group" aria-label="Confirmar eliminación">
                <span>
                  Vas a eliminar {{ clientsToDelete.length === 1 ? 'el cliente' : 'los clientes' }}:
                  {{ clientsToDelete.join(', ') }}. Esta acción no se puede deshacer. ¿Quieres
                  confirmar?
                </span>
                <button
                  class="button"
                  type="button"
                  (click)="cancelDeleteSelected()"
                  [disabled]="deletingClients()"
                >
                  Cancelar
                </button>
                <button
                  class="button records-delete-button"
                  type="button"
                  (click)="deleteSelectedClients()"
                  [disabled]="deletingClients()"
                >
                  {{ deletingClients() ? 'Eliminando...' : 'Confirmar eliminación' }}
                </button>
              </div>
            }
            @if (deleteNotice()) {
              <p class="records-selection-notice" role="status">{{ deleteNotice() }}</p>
            }
            <app-data-table ariaLabel="Listado de clientes">
              <table class="data-table">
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
                  @for (client of paginatedClients; track client.numeroCliente) {
                    <tr [class.row-selected]="selectedClients().has(client.numeroCliente)">
                      <td>
                        <input
                          class="record-select"
                          type="checkbox"
                          [checked]="selectedClients().has(client.numeroCliente)"
                          [disabled]="deletingClients()"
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
            </app-data-table>
            <div class="pagination" aria-label="Paginación de clientes">
              <span class="pagination-info">
                Mostrando
                {{ filteredClients.length === 0 ? 0 : startIndex + 1 }}
                -
                {{ Math.min(startIndex + pageSize, filteredClients.length) }}
                de {{ filteredClients.length }} clientes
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
                  {{ filteredClients.length === 0 ? 0 : currentPage() + 1 }} de {{ totalPages }}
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
export class ClientesPage implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listClientes = inject(ListClientesUseCase);
  private readonly deleteCliente = inject(DeleteClienteUseCase);

  readonly profile = this.session.profile;
  readonly clients = signal<Cliente[]>([]);
  readonly selectedClients = signal<Set<string>>(new Set());
  readonly searchQuery = signal('');
  readonly deletingClients = signal(false);
  readonly confirmingDelete = signal(false);
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  readonly deleteNotice = signal('');
  readonly Math = Math;
  readonly currentPage = signal(0);
  readonly pageSize = 4;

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

  get totalPages(): number {
    return Math.ceil(this.filteredClients.length / this.pageSize);
  }

  get startIndex(): number {
    return this.currentPage() * this.pageSize;
  }

  get paginatedClients(): Cliente[] {
    return this.filteredClients.slice(this.startIndex, this.startIndex + this.pageSize);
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
    this.currentPage.set(0);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(0, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(Math.max(0, this.totalPages - 1), page + 1));
  }

  toggleClientSelection(numeroCliente: string): void {
    this.deleteNotice.set('');
    this.confirmingDelete.set(false);
    const selected = new Set(this.selectedClients());
    if (selected.has(numeroCliente)) selected.delete(numeroCliente);
    else selected.add(numeroCliente);
    this.selectedClients.set(selected);
  }

  get clientsToDelete(): string[] {
    return this.clients()
      .filter((client) => this.selectedClients().has(client.numeroCliente))
      .map((client) => `${client.nombre} ${client.apellidos} (${client.numeroCliente})`);
  }

  requestDeleteSelected(): void {
    if (this.selectedClients().size === 0 || this.deletingClients()) return;
    const selected = this.clients().filter((client) =>
      this.selectedClients().has(client.numeroCliente),
    );
    if (selected.some((client) => this.detailClientId(client) === null)) {
      this.deleteNotice.set(
        'No se pueden eliminar todos los clientes seleccionados: falta el ID numérico de alguno.',
      );
      return;
    }
    this.deleteNotice.set('');
    this.confirmingDelete.set(true);
  }

  cancelDeleteSelected(): void {
    if (this.deletingClients()) return;
    this.confirmingDelete.set(false);
  }

  async deleteSelectedClients(): Promise<void> {
    if (!this.confirmingDelete() || this.deletingClients()) return;
    const selected = this.clients()
      .filter((client) => this.selectedClients().has(client.numeroCliente))
      .map((client) => ({ client, id: this.detailClientId(client) }));
    if (selected.length === 0 || selected.some((item) => item.id === null)) {
      this.confirmingDelete.set(false);
      this.deleteNotice.set('No se pudieron eliminar los clientes: falta un ID numérico válido.');
      return;
    }

    const validSelection = selected.filter(
      (item): item is { client: Cliente; id: number } => item.id !== null,
    );
    this.deletingClients.set(true);
    this.deleteNotice.set('');
    try {
      const results = await Promise.allSettled(
        validSelection.map((item) => firstValueFrom(this.deleteCliente.execute(item.id))),
      );
      const deletedNumbers = new Set(
        validSelection
          .filter((_, index) => results[index]?.status === 'fulfilled')
          .map((item) => item.client.numeroCliente),
      );
      const failedResult = results.find((result) => result.status === 'rejected');
      this.clients.update((clients) =>
        clients.filter((client) => !deletedNumbers.has(client.numeroCliente)),
      );
      this.currentPage.update((page) => Math.min(page, Math.max(0, this.totalPages - 1)));
      this.selectedClients.update(
        (selectedClients) =>
          new Set([...selectedClients].filter((numero) => !deletedNumbers.has(numero))),
      );
      this.confirmingDelete.set(false);

      if (failedResult?.status === 'rejected') {
        const message =
          failedResult.reason instanceof Error
            ? failedResult.reason.message
            : 'Error del servidor.';
        this.deleteNotice.set(
          `${deletedNumbers.size} cliente(s) eliminado(s); ${results.length - deletedNumbers.size} no se pudieron eliminar. ${message}`,
        );
      } else {
        this.deleteNotice.set(`${deletedNumbers.size} cliente(s) eliminado(s) correctamente.`);
      }
    } catch (error: unknown) {
      this.confirmingDelete.set(false);
      this.deleteNotice.set(
        error instanceof Error ? error.message : 'No se pudieron eliminar los clientes.',
      );
    } finally {
      this.deletingClients.set(false);
    }
  }

  async loadClients(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.clients.set(await firstValueFrom(this.listClientes.execute()));
      this.currentPage.set(0);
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
