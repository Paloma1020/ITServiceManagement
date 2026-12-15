import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { DeleteEmpleadoUseCase } from '../../../application/use-cases/empleados/delete-empleado.use-case';
import { UpdateEmpleadoUseCase } from '../../../application/use-cases/empleados/update-empleado.use-case';
import { ListEmpleadosUseCase } from '../../../application/use-cases/empleados/list-empleados.use-case';
import { GetEmpleadoUseCase } from '../../../application/use-cases/empleados/get-empleado.use-case';
import { Empleado } from '../../../domain/entities/empleado';
import { ActualizarEmpleado } from '../../../domain/models/registro-empleado.model';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DataTableComponent, WorkspaceLayoutComponent],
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

      .record-detail-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin-top: 1.25rem;
      }

      .record-edit-field {
        width: 100%;
        max-width: none;
        min-height: 2.5rem;
        padding: 0.5rem 0.65rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.5rem;
        font: inherit;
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
    <app-workspace-layout>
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
                  <dt>Nombre</dt>
                  <dd>
                    @if (editingEmployee()) {
                      <input
                        class="record-edit-field"
                        aria-label="Nombre"
                        [formControl]="employeeForm.controls.nombre"
                      />
                    } @else {
                      {{ employee.nombre }}
                    }
                  </dd>
                  <dt>Apellidos</dt>
                  <dd>
                    @if (editingEmployee()) {
                      <input
                        class="record-edit-field"
                        aria-label="Apellidos"
                        [formControl]="employeeForm.controls.apellidos"
                      />
                    } @else {
                      {{ employee.apellidos }}
                    }
                  </dd>
                  <dt>Email</dt>
                  <dd>
                    @if (editingEmployee()) {
                      <input
                        class="record-edit-field"
                        type="email"
                        aria-label="Email"
                        [formControl]="employeeForm.controls.email"
                      />
                    } @else {
                      {{ employee.email }}
                    }
                  </dd>
                  <dt>Teléfono</dt>
                  <dd>
                    @if (editingEmployee()) {
                      <input
                        class="record-edit-field"
                        type="tel"
                        aria-label="Teléfono"
                        [formControl]="employeeForm.controls.telefono"
                      />
                    } @else {
                      {{ employee.telefono || '—' }}
                    }
                  </dd>
                  <dt>Especialidad</dt>
                  <dd>
                    @if (editingEmployee()) {
                      <input
                        class="record-edit-field"
                        aria-label="Especialidad"
                        [formControl]="employeeForm.controls.especialidad"
                      />
                    } @else {
                      {{ employee.especialidad || '—' }}
                    }
                  </dd>
                  <dt>Departamento</dt>
                  <dd>
                    @if (editingEmployee()) {
                      <input
                        class="record-edit-field"
                        aria-label="Departamento"
                        [formControl]="employeeForm.controls.departamento"
                      />
                    } @else {
                      {{ employee.departamento || '—' }}
                    }
                  </dd>
                  <dt>Rol</dt>
                  <dd>{{ employee.roles }}</dd>
                </dl>
                @if (updateError()) {
                  <p class="notice notice-error" role="alert">{{ updateError() }}</p>
                }
                @if (updateSuccess()) {
                  <p class="notice notice-success" role="status">{{ updateSuccess() }}</p>
                }
                <div class="record-detail-actions">
                  @if (!editingEmployee()) {
                    <button
                      class="button button-primary"
                      type="button"
                      (click)="editEmployee(employee)"
                      [disabled]="savingEmployee()"
                    >
                      Editar empleado
                    </button>
                  } @else {
                    <button
                      class="button"
                      type="button"
                      (click)="cancelEmployeeEdit(employee)"
                      [disabled]="savingEmployee()"
                    >
                      Cancelar
                    </button>
                    <button
                      class="button button-primary"
                      type="button"
                      (click)="saveEmployee(employee)"
                      [disabled]="savingEmployee()"
                    >
                      {{ savingEmployee() ? 'Guardando...' : 'Guardar' }}
                    </button>
                  }
                </div>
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
                <a class="button button-primary" routerLink="/empleados/crear">Añadir empleado</a>
                <button
                  class="button records-delete-button"
                  type="button"
                  [disabled]="selectedEmployees().size === 0 || deletingEmployees()"
                  (click)="requestDeleteSelected()"
                >
                  {{
                    deletingEmployees()
                      ? 'Eliminando...'
                      : 'Eliminar (' + selectedEmployees().size + ')'
                  }}
                </button>
              </div>
            </div>
            @if (confirmingDelete()) {
              <div class="records-selection-notice" role="group" aria-label="Confirmar eliminación">
                <span>
                  Vas a eliminar
                  {{ employeesToDelete().length === 1 ? 'el empleado' : 'los empleados' }}:
                  {{ employeesToDelete().join(', ') }}. Esta acción no se puede deshacer. ¿Quieres
                  confirmar?
                </span>
                <button
                  class="button"
                  type="button"
                  (click)="cancelDeleteSelected()"
                  [disabled]="deletingEmployees()"
                >
                  Cancelar
                </button>
                <button
                  class="button records-delete-button"
                  type="button"
                  (click)="deleteSelectedEmployees()"
                  [disabled]="deletingEmployees()"
                >
                  {{ deletingEmployees() ? 'Eliminando...' : 'Confirmar eliminación' }}
                </button>
              </div>
            }
            @if (deleteNotice()) {
              <p class="records-selection-notice" role="status">{{ deleteNotice() }}</p>
            }
            <app-data-table ariaLabel="Listado de empleados">
              <table class="data-table">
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
                  @for (employee of paginatedEmployees; track employee.numeroEmpleado) {
                    <tr [class.row-selected]="selectedEmployees().has(employee.numeroEmpleado)">
                      <td>
                        <input
                          class="record-select"
                          type="checkbox"
                          [checked]="selectedEmployees().has(employee.numeroEmpleado)"
                          [disabled]="deletingEmployees()"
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
            </app-data-table>
            <div class="pagination" aria-label="Paginación de empleados">
              <span class="pagination-info">
                Mostrando
                {{ filteredEmployees.length === 0 ? 0 : startIndex + 1 }}
                -
                {{ Math.min(startIndex + pageSize, filteredEmployees.length) }}
                de {{ filteredEmployees.length }} empleados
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
                  {{ filteredEmployees.length === 0 ? 0 : currentPage() + 1 }} de {{ totalPages }}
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
export class EmpleadosPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly listEmpleados = inject(ListEmpleadosUseCase);
  private readonly getEmpleado = inject(GetEmpleadoUseCase);
  private readonly deleteEmpleado = inject(DeleteEmpleadoUseCase);
  private readonly updateEmpleado = inject(UpdateEmpleadoUseCase);
  private readonly builder = inject(FormBuilder).nonNullable;

  readonly profile = this.session.profile;
  readonly Math = Math;
  readonly employees = signal<Empleado[]>([]);
  readonly employeeDetail = signal<Empleado | null>(null);
  readonly selectedEmployees = signal<Set<string>>(new Set());
  readonly searchQuery = signal('');
  readonly currentPage = signal(0);
  readonly pageSize = 4;
  readonly deletingEmployees = signal(false);
  readonly confirmingDelete = signal(false);
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  readonly deleteNotice = signal('');
  readonly editingEmployee = signal(false);
  readonly savingEmployee = signal(false);
  readonly updateError = signal('');
  readonly updateSuccess = signal('');
  readonly employeeForm = this.builder.group({
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telefono: [''],
    especialidad: [''],
    departamento: [''],
  });
  get idParam(): string | null {
    return this.route.snapshot.paramMap.get('id');
  }

  private get employeeId(): number | null {
    const id = this.idParam;
    if (!id || !/^[1-9]\d*$/.test(id)) return null;
    const parsedId = Number(id);
    return Number.isSafeInteger(parsedId) ? parsedId : null;
  }

  editEmployee(employee: Empleado): void {
    if (this.employeeId === null) {
      this.updateError.set(
        'No se puede actualizar el empleado porque falta un ID numérico válido.',
      );
      return;
    }

    this.employeeForm.reset({
      nombre: employee.nombre,
      apellidos: employee.apellidos,
      email: employee.email,
      telefono: employee.telefono ?? '',
      especialidad: employee.especialidad ?? '',
      departamento: employee.departamento ?? '',
    });
    this.updateError.set('');
    this.updateSuccess.set('');
    this.editingEmployee.set(true);
  }

  cancelEmployeeEdit(employee: Empleado): void {
    this.employeeForm.reset({
      nombre: employee.nombre,
      apellidos: employee.apellidos,
      email: employee.email,
      telefono: employee.telefono ?? '',
      especialidad: employee.especialidad ?? '',
      departamento: employee.departamento ?? '',
    });
    this.editingEmployee.set(false);
    this.updateError.set('');
    this.updateSuccess.set('');
  }

  async saveEmployee(employee: Empleado): Promise<void> {
    const id = this.employeeId;
    if (id === null) {
      this.updateError.set(
        'No se puede actualizar el empleado porque falta un ID numérico válido.',
      );
      return;
    }
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      this.updateError.set('Revisa el nombre, los apellidos y el correo electrónico.');
      return;
    }

    const values = this.employeeForm.getRawValue();
    const data: ActualizarEmpleado = {
      ...values,
      roles: employee.roles,
    };
    this.savingEmployee.set(true);
    this.updateError.set('');
    this.updateSuccess.set('');
    try {
      const response = await firstValueFrom(this.updateEmpleado.execute(id, data));
      const updatedEmployee: Empleado = {
        ...employee,
        ...data,
        ...response,
        id: response.id ?? employee.id ?? id,
        operacion: employee.operacion,
      };
      this.employeeDetail.set(updatedEmployee);
      this.editingEmployee.set(false);
      this.updateSuccess.set('Empleado actualizado correctamente.');
    } catch (error: unknown) {
      this.updateError.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el empleado.',
      );
    } finally {
      this.savingEmployee.set(false);
    }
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

  get totalPages(): number {
    return Math.ceil(this.filteredEmployees.length / this.pageSize);
  }

  get startIndex(): number {
    return this.currentPage() * this.pageSize;
  }

  get paginatedEmployees(): Empleado[] {
    return this.filteredEmployees.slice(this.startIndex, this.startIndex + this.pageSize);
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

  toggleEmployeeSelection(numeroEmpleado: string, event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLInputElement)) return;

    this.deleteNotice.set('');
    this.confirmingDelete.set(false);
    const selected = new Set(this.selectedEmployees());
    if (target.checked) selected.add(numeroEmpleado);
    else selected.delete(numeroEmpleado);
    this.selectedEmployees.set(selected);
  }

  employeesToDelete(): string[] {
    return this.employees()
      .filter((employee) => this.selectedEmployees().has(employee.numeroEmpleado))
      .map((employee) => `${employee.nombre} ${employee.apellidos} (${employee.numeroEmpleado})`);
  }

  requestDeleteSelected(): void {
    if (this.selectedEmployees().size === 0 || this.deletingEmployees()) return;
    const selected = this.employees().filter((employee) =>
      this.selectedEmployees().has(employee.numeroEmpleado),
    );
    if (
      selected.some(
        (employee) =>
          employee.id === undefined || !Number.isSafeInteger(employee.id) || employee.id <= 0,
      )
    ) {
      this.deleteNotice.set(
        'No se pueden eliminar todos los empleados seleccionados: falta el ID numérico de alguno.',
      );
      return;
    }
    this.deleteNotice.set('');
    this.confirmingDelete.set(true);
  }

  cancelDeleteSelected(): void {
    if (this.deletingEmployees()) return;
    this.confirmingDelete.set(false);
  }

  async deleteSelectedEmployees(): Promise<void> {
    if (!this.confirmingDelete() || this.deletingEmployees()) return;
    const selected = this.employees()
      .filter((employee) => this.selectedEmployees().has(employee.numeroEmpleado))
      .map((employee) => ({ employee, id: employee.id }));
    if (
      selected.length === 0 ||
      selected.some(
        (item) => item.id === undefined || !Number.isSafeInteger(item.id) || item.id <= 0,
      )
    ) {
      this.confirmingDelete.set(false);
      this.deleteNotice.set('No se pudieron eliminar los empleados: falta un ID numérico válido.');
      return;
    }

    const validSelection = selected.filter(
      (item): item is { employee: Empleado; id: number } =>
        item.id !== undefined && Number.isSafeInteger(item.id) && item.id > 0,
    );
    this.deletingEmployees.set(true);
    this.deleteNotice.set('');
    try {
      const results = await Promise.allSettled(
        validSelection.map((item) => firstValueFrom(this.deleteEmpleado.execute(item.id))),
      );
      const deletedNumbers = new Set(
        validSelection
          .filter((_, index) => results[index]?.status === 'fulfilled')
          .map((item) => item.employee.numeroEmpleado),
      );
      const failedResult = results.find((result) => result.status === 'rejected');
      this.employees.update((employees) =>
        employees.filter((employee) => !deletedNumbers.has(employee.numeroEmpleado)),
      );
      this.currentPage.update((page) => Math.min(page, Math.max(0, this.totalPages - 1)));
      this.selectedEmployees.update(
        (selectedEmployees) =>
          new Set([...selectedEmployees].filter((numero) => !deletedNumbers.has(numero))),
      );
      this.confirmingDelete.set(false);

      if (failedResult?.status === 'rejected') {
        const message =
          failedResult.reason instanceof Error
            ? failedResult.reason.message
            : 'Error del servidor.';
        this.deleteNotice.set(
          `${deletedNumbers.size} empleado(s) eliminado(s); ${results.length - deletedNumbers.size} no se pudieron eliminar. ${message}`,
        );
      } else {
        this.deleteNotice.set(`${deletedNumbers.size} empleado(s) eliminado(s) correctamente.`);
      }
    } catch (error: unknown) {
      this.confirmingDelete.set(false);
      this.deleteNotice.set(
        error instanceof Error ? error.message : 'No se pudieron eliminar los empleados.',
      );
    } finally {
      this.deletingEmployees.set(false);
    }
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
        this.currentPage.set(0);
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
