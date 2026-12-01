import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListEmpleadosUseCase } from '../../../application/use-cases/empleados/list-empleados.use-case';
import { GetEmpleadoUseCase } from '../../../application/use-cases/empleados/get-empleado.use-case';
import { Empleado } from '../../../domain/entities/empleado';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';

@Component({
  standalone: true,
  imports: [RouterLink],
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

      .record-detail-item h3 {
        margin: 0 0 0.75rem;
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
          <a class="nav-link" routerLink="/admin/dashboard">
            <span>◫</span>
            Dashboard
          </a>
          <a class="nav-link" routerLink="/ordenes-trabajo">
            <span>▤</span>
            Órdenes de trabajo
          </a>
          <a
            class="nav-link nav-link-active"
            routerLink="/empleados/listaempleados"
            aria-current="page"
          >
            <span>♙</span>
            Empleados
          </a>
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
              <span>{{ profile()?.email ?? 'Administrador' }}</span>
            </div>
            <div class="user-avatar" aria-hidden="true">
              {{ profile()?.nombre?.slice(0, 1) ?? 'A' }}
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
          @if (idParam) {
            <a class="record-back-link" routerLink="/empleados/listaempleados">
              ← Volver a empleados
            </a>
          }
          <div>
            <span class="eyebrow">GESTIÓN DEL EQUIPO</span>
          </div>
          <div class="dashboard-title-row">
            <div>
              <h1>{{ idParam ? 'Detalle del empleado' : 'Empleados' }}</h1>
              <p>
                {{
                  idParam
                    ? 'Consulta la información del empleado y sus operaciones asignadas.'
                    : 'Consulta el equipo y sus datos de contacto y departamento.'
                }}
              </p>
            </div>
            <span class="welcome-icon" aria-hidden="true">♙</span>
          </div>

          @if (error()) {
            <div class="notice notice-error records-error" role="alert">
              <span>{{ error() }}</span>
              <button type="button" class="records-retry" (click)="loadEmployees()">
                Reintentar
              </button>
            </div>
          } @else if (loading()) {
            <p class="records-state" role="status">Cargando empleados…</p>
          } @else if (idParam) {
            @if (employeeDetail(); as employee) {
              <article class="record-detail" aria-label="Información del empleado">
                <section class="record-detail-section" aria-labelledby="employee-info-title">
                  <h2 id="employee-info-title">{{ employee.nombre }} {{ employee.apellidos }}</h2>
                  <dl>
                    <dt>Número de empleado</dt>
                    <dd>{{ employee.numeroEmpleado }}</dd>
                    <dt>Email</dt>
                    <dd>{{ employee.email }}</dd>
                    <dt>Teléfono</dt>
                    <dd>{{ employee.telefono || '—' }}</dd>
                    <dt>Especialidad</dt>
                    <dd>{{ employee.especialidad || '—' }}</dd>
                    <dt>Departamento</dt>
                    <dd>{{ employee.departamento || '—' }}</dd>
                    <dt>Rol</dt>
                    <dd>{{ employee.roles }}</dd>
                  </dl>
                </section>
                <section class="record-detail-section" aria-labelledby="employee-operations-title">
                  <h2 id="employee-operations-title">
                    Operaciones asignadas ({{ employee.operacion.length }})
                  </h2>
                  @for (operation of employee.operacion; track operation.numeroOperacion) {
                    <article class="record-detail-item">
                      <h3>
                        @if (operation.id; as operationId) {
                          <a [routerLink]="['/operaciones', operationId]">
                            Operación {{ operation.numeroOperacion }}
                          </a>
                        } @else {
                          Operación {{ operation.numeroOperacion }}
                        }
                      </h3>
                      <dl>
                        <dt>Descripción</dt>
                        <dd>{{ operation.descripcion }}</dd>
                        <dt>Estado</dt>
                        <dd>{{ operation.estado }}</dd>
                        <dt>Empleado</dt>
                        <dd>{{ operation.nombreEmpleado }} · {{ operation.numeroEmpleado }}</dd>
                        <dt>ID del empleado</dt>
                        <dd>{{ operation.empleadoId }}</dd>
                        <dt>Orden de trabajo</dt>
                        <dd>{{ operation.numeroOrden }} (ID {{ operation.ordenTrabajoId }})</dd>
                      </dl>
                    </article>
                  } @empty {
                    <p class="records-state">Este empleado no tiene operaciones asignadas.</p>
                  }
                </section>
              </article>
            } @else {
              <section class="records-card">
                <p class="records-state">No se encontró el empleado con ID {{ idParam }}.</p>
              </section>
            }
          } @else {
            <section class="records-card" aria-labelledby="employees-table-title">
              <div class="records-toolbar">
                <div>
                  <h2 id="employees-table-title">Listado de empleados</h2>
                  <p>{{ filteredEmployees.length }} de {{ employees().length }} empleados</p>
                </div>
                <label class="records-search">
                  <span aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    placeholder="Buscar por nombre"
                    aria-label="Buscar empleados por nombre"
                    [value]="searchQuery()"
                    (input)="updateSearch($event)"
                  />
                </label>
                <div class="records-toolbar-actions">
                  <button
                    class="button records-delete-button"
                    type="button"
                    [disabled]="selectedEmployees().size === 0"
                    (click)="notifyDeleteUnavailable()"
                  >
                    Eliminar ({{ selectedEmployees().size }})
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
                      <th scope="col">Empleado</th>
                      <th scope="col">Número empleado</th>
                      <th scope="col">Email</th>
                      <th scope="col">Operaciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (employee of filteredEmployees; track employee.numeroEmpleado) {
                      <tr [class.row-selected]="selectedEmployees().has(employee.numeroEmpleado)">
                        <td>
                          <input
                            class="record-select"
                            type="checkbox"
                            [checked]="selectedEmployees().has(employee.numeroEmpleado)"
                            [attr.aria-label]="'Seleccionar empleado ' + employee.numeroEmpleado"
                            (change)="toggleEmployeeSelection(employee.numeroEmpleado, $event)"
                          />
                        </td>
                        <td>
                          @if (employee.id; as employeeId) {
                          <a [routerLink]="['/empleados/listaempleados', employeeId]">
                            <strong>{{ employee.nombre }} {{ employee.apellidos }}</strong>
                          </a>
                          } @else {
                          <strong>{{ employee.nombre }} {{ employee.apellidos }}</strong>
                          }
                        </td>
                        <td>{{ employee.numeroEmpleado }}</td>
                        <td>{{ employee.email }}</td>
                        <td>{{ employee.operacion.length }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="5" class="records-state">
                          {{
                            searchQuery().trim()
                              ? 'No hay empleados que coincidan con la búsqueda.'
                              : 'Todavía no hay empleados registrados.'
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
export class EmpleadosPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listEmpleados = inject(ListEmpleadosUseCase);
  private readonly getEmpleado = inject(GetEmpleadoUseCase);

  readonly profile = this.session.profile;
  readonly employees = signal<Empleado[]>([]);
  readonly employeeDetail = signal<Empleado | null>(null);
  readonly selectedEmployees = signal<Set<string>>(new Set());
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  readonly deleteNotice = signal('');
  get idParam(): string | null {
    return this.route.snapshot.paramMap.get('id');
  }

  private get employeeId(): number | null {
    const id = this.idParam;
    if (!id || !/^[1-9]\d*$/.test(id)) return null;
    const parsedId = Number(id);
    return Number.isSafeInteger(parsedId) ? parsedId : null;
  }

  ngOnInit(): void {
    this.loadEmployees();
  }

  get filteredEmployees(): Empleado[] {
    const query = this.normalizeSearch(this.searchQuery());
    if (!query) return this.employees();
    return this.employees().filter((employee) =>
      this.normalizeSearch(`${employee.nombre} ${employee.apellidos}`).includes(query),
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

  toggleEmployeeSelection(numeroEmpleado: string, event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLInputElement)) return;

    this.deleteNotice.set('');
    const selected = new Set(this.selectedEmployees());
    if (target.checked) selected.add(numeroEmpleado);
    else selected.delete(numeroEmpleado);
    this.selectedEmployees.set(selected);
  }

  notifyDeleteUnavailable(): void {
    this.deleteNotice.set('La eliminación requiere configurar el endpoint DELETE del backend.');
  }

  async loadEmployees(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    this.employeeDetail.set(null);
    try {
      if (this.idParam) {
        const id = this.employeeId;
        if (id === null) {
          throw new Error('El identificador del empleado debe ser un entero positivo.');
        }
        this.employeeDetail.set(await firstValueFrom(this.getEmpleado.execute(id)));
      } else {
        this.employees.set(await firstValueFrom(this.listEmpleados.execute()));
      }
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cargar el listado de empleados.',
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
