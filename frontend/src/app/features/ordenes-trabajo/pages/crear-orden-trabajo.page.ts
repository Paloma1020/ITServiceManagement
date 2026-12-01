import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ListClientesUseCase } from '../../../application/use-cases/clientes/list-clientes.use-case';
import { ListEmpleadosUseCase } from '../../../application/use-cases/empleados/list-empleados.use-case';
import { CreateOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/create-orden-trabajo.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { Cliente } from '../../../domain/entities/cliente';
import { Dispositivo } from '../../../domain/entities/dispositivo';
import { Empleado } from '../../../domain/entities/empleado';
import { Estado } from '../../../domain/enums/estado';
import { UserRole } from '../../../domain/enums/user-role';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RouterLinkActive],
  styles: [
    `
      .create-order-card {
        overflow: visible;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 1rem;
        background: var(--color-surface, #fff);
        box-shadow: 0 12px 32px rgb(15 23 42 / 7%);
      }

      .card-heading {
        padding: 1.5rem 1.75rem;
        border-bottom: 1px solid var(--color-border, #e5e7eb);
      }

      .card-heading h2 {
        margin: 0;
        color: var(--color-text, #1f2937);
        font-size: 1.2rem;
      }

      .card-heading p,
      .section-heading p {
        margin: 0.4rem 0 0;
        color: var(--color-text-muted, #6b7280);
      }

      .order-section {
        position: relative;
        padding: 1.5rem 1.75rem;
        border-bottom: 1px solid var(--color-border, #e5e7eb);
      }

      .section-heading {
        display: flex;
        align-items: flex-start;
        gap: 0.8rem;
        margin-bottom: 1.2rem;
      }

      .section-heading h2 {
        margin: 0;
        font-size: 1.05rem;
      }

      .section-number {
        display: grid;
        width: 2rem;
        height: 2rem;
        flex: 0 0 auto;
        place-items: center;
        border-radius: 0.65rem;
        background: #e8f3f0;
        color: var(--color-primary, #347b70);
        font-size: 0.82rem;
        font-weight: 700;
      }

      .order-fields {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem 1.25rem;
      }

      .form-field {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 0.45rem;
      }

      .form-field-wide {
        grid-column: 1 / -1;
      }

      .form-field label {
        color: var(--color-text-muted, #6b7280);
        font-size: 0.88rem;
        font-weight: 600;
      }

      .form-field input,
      .form-field select {
        width: 100%;
        min-width: 0;
        min-height: 2.85rem;
        padding: 0.7rem 0.8rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.6rem;
        background: white;
        color: var(--color-text, #1f2937);
        font: inherit;
        box-sizing: border-box;
        transition:
          border-color 150ms ease,
          box-shadow 150ms ease;
      }

      .form-field input:focus,
      .form-field select:focus {
        outline: none;
        border-color: var(--color-primary, #347b70);
        box-shadow: 0 0 0 3px rgb(52 123 112 / 14%);
      }

      .form-field input:disabled {
        background: #f3f4f6;
        color: #6b7280;
        cursor: not-allowed;
      }

      .picker {
        position: relative;
      }

      .picker input[type='search'] {
        padding-right: 2.5rem;
      }

      .picker-results {
        margin-top: 0.65rem;
        max-height: 18rem;
        overflow-y: auto;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.7rem;
        background: white;
      }

      .picker-table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }

      .picker-table th {
        position: sticky;
        z-index: 1;
        top: 0;
        padding: 0.65rem 0.8rem;
        background: #f3f6f5;
        color: var(--color-text-muted, #6b7280);
        font-size: 0.76rem;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      .picker-table td {
        padding: 0.65rem 0.8rem;
        border-top: 1px solid var(--color-border, #e5e7eb);
        color: var(--color-text-muted, #6b7280);
        font-size: 0.9rem;
        white-space: nowrap;
      }

      .picker-table tbody tr:hover {
        background: #f0f7f5;
      }

      .picker-table tbody tr.picker-row-selected {
        background: #e8f3f0;
      }

      .picker-table-select {
        width: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--color-text, #1f2937);
        cursor: pointer;
        font: inherit;
        font-weight: 600;
        text-align: left;
      }

      .picker-table-select:focus-visible {
        outline: 2px solid var(--color-primary, #347b70);
        outline-offset: 3px;
      }

      .picker-message {
        margin: 0;
        padding: 0.85rem;
        color: var(--color-text-muted, #6b7280);
        font-size: 0.86rem;
      }

      .text-button,
      .secondary-button {
        padding: 0.5rem 0.7rem;
        border: 1px solid var(--color-border, #d1d5db);
        border-radius: 0.5rem;
        background: white;
        color: var(--color-primary, #347b70);
        cursor: pointer;
        font: inherit;
        font-size: 0.88rem;
        font-weight: 600;
      }

      .device-list {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.8rem;
      }

      .device-option {
        min-width: 0;
        padding: 1rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.75rem;
        background: white;
        color: var(--color-text, #1f2937);
        cursor: pointer;
        font: inherit;
        text-align: left;
        transition:
          border-color 150ms ease,
          background 150ms ease,
          box-shadow 150ms ease;
      }

      .device-option:hover,
      .device-option:focus-visible,
      .device-option-selected {
        outline: none;
        border-color: var(--color-primary, #347b70);
        background: #f3f8f6;
        box-shadow: 0 0 0 2px rgb(52 123 112 / 10%);
      }

      .device-option strong,
      .device-option span {
        display: block;
      }

      .device-option span {
        margin-top: 0.4rem;
        color: var(--color-text-muted, #6b7280);
        font-size: 0.86rem;
      }

      .empty-state,
      .pending-panel {
        padding: 1rem;
        border: 1px dashed var(--color-border, #d1d5db);
        border-radius: 0.75rem;
        background: #f9fafb;
        color: var(--color-text-muted, #6b7280);
      }

      .empty-state p,
      .pending-panel p {
        margin: 0;
      }

      .pending-panel {
        margin-top: 0.9rem;
        border-style: solid;
      }

      .pending-panel strong {
        display: block;
        margin-bottom: 0.35rem;
        color: var(--color-text, #1f2937);
      }

      .pending-panel .order-fields {
        margin-top: 1rem;
      }

      .pending-panel button {
        margin-top: 0.8rem;
      }

      .inline-note {
        margin: 0.65rem 0 0;
        color: var(--color-text-muted, #6b7280);
        font-size: 0.88rem;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        padding: 1.25rem 1.75rem;
      }

      .form-actions button,
      .form-actions a {
        padding: 0.75rem 1.25rem;
        border: 0;
        border-radius: 0.5rem;
        cursor: pointer;
        font: inherit;
        font-weight: 600;
        text-decoration: none;
      }

      .form-actions button[type='submit'] {
        background: var(--color-primary, #347b70);
        color: white;
      }

      .form-actions a {
        background: #e5e7eb;
        color: #374151;
      }

      .form-actions button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .notice-error,
      .notice-success {
        padding: 1rem;
        margin: 1rem 0;
        border-radius: 0.5rem;
      }

      .notice-error {
        background: #fee2e2;
        color: #991b1b;
      }

      .notice-success {
        background: #dcfce7;
        color: #166534;
      }

      .loading-note {
        color: var(--color-text-muted, #6b7280);
      }

      @media (max-width: 600px) {
        .card-heading,
        .order-section,
        .form-actions {
          padding-right: 1rem;
          padding-left: 1rem;
        }

        .order-fields,
        .device-list {
          grid-template-columns: minmax(0, 1fr);
        }

        .form-field-wide {
          grid-column: auto;
        }

        .form-actions {
          flex-direction: column;
        }

        .form-actions button,
        .form-actions a {
          text-align: center;
        }
      }
    `,
  ],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/">
          <span class="brand-mark">b</span><span>bitcare</span>
        </a>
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
          <a class="order-back-link" routerLink="/ordenes-trabajo">← Volver a órdenes</a>
          <span class="eyebrow">GESTIÓN DE OPERACIONES</span>
          <div class="dashboard-title-row">
            <div>
              <h1>Crear orden de trabajo</h1>
              <p>Completa los datos de la orden, el cliente, el empleado y el dispositivo.</p>
            </div>
            <span class="welcome-icon" aria-hidden="true">▤</span>
          </div>

          @if (createdOrder()) {
            <div class="notice-success" role="status">
              Orden {{ createdOrder() }} creada correctamente.
              <a routerLink="/ordenes-trabajo">Volver al listado de órdenes</a>
            </div>
          } @else {
            @if (error()) {
              <div class="notice-error" role="alert">{{ error() }}</div>
            }

            <form class="create-order-card" [formGroup]="form" (ngSubmit)="createOrder()">
              <header class="card-heading">
                <h2>Información de la orden</h2>
                <p>Asigna un cliente, un empleado y uno de sus dispositivos.</p>
              </header>

              <section class="order-section" aria-labelledby="order-data-heading">
                <div class="section-heading">
                  <span class="section-number">01</span>
                  <div>
                    <h2 id="order-data-heading">Datos de la orden</h2>
                    <p>Define el motivo y la fecha prevista.</p>
                  </div>
                </div>
                <div class="order-fields">
                  <div class="form-field">
                    <label for="order-delivery-date">Fecha de entrega</label>
                    <input
                      id="order-delivery-date"
                      type="date"
                      formControlName="fechaEntrega"
                      required
                    />
                  </div>
                  <div class="form-field">
                    <label for="order-state">Estado inicial</label>
                    <select id="order-state" formControlName="estado">
                      <option [value]="Estado.PENDIENTE">Pendiente</option>
                      <option [value]="Estado.EN_PROCESO">En proceso</option>
                      <option [value]="Estado.FINALIZADA">Finalizada</option>
                      <option [value]="Estado.CANCELADA">Cancelada</option>
                    </select>
                  </div>
                  <div class="form-field form-field-wide">
                    <label for="order-description">Descripción</label>
                    <input id="order-description" formControlName="descripcion" required />
                  </div>
                </div>
              </section>

              <section class="order-section" aria-labelledby="client-heading">
                <div class="section-heading">
                  <span class="section-number">02</span>
                  <div>
                    <h2 id="client-heading">Cliente</h2>
                    <p>Busca por número, nombre o apellidos.</p>
                  </div>
                </div>
                <div class="form-field picker">
                  <label for="client-search">Buscar cliente</label>
                  <input
                    id="client-search"
                    type="search"
                    [value]="clientSearch()"
                    (input)="updateClientSearch($event)"
                    placeholder="Ej. 10025 o María García"
                  />
                  <div class="picker-results" id="client-results">
                    @if (loadingClients()) {
                      <p class="picker-message" role="status">Cargando clientes...</p>
                    } @else if (clientsError()) {
                      <p class="notice-error" role="alert">
                        {{ clientsError() }}
                        <button type="button" class="text-button" (click)="loadClients()">
                          Reintentar
                        </button>
                      </p>
                    } @else if (filteredClients.length) {
                      <table class="picker-table" aria-label="Resultados de clientes">
                        <thead>
                          <tr>
                            <th scope="col">Cliente</th>
                            <th scope="col">Número</th>
                          </tr>
                        </thead>
                        <tbody>
                          @for (client of filteredClients; track client.numeroCliente) {
                            <tr
                              [class.picker-row-selected]="
                                form.controls.numeroCliente.value === client.numeroCliente
                              "
                            >
                              <td>
                                <button
                                  type="button"
                                  class="picker-table-select"
                                  (click)="selectClient(client)"
                                >
                                  {{ client.nombre }} {{ client.apellidos }}
                                </button>
                              </td>
                              <td>{{ client.numeroCliente }}</td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    } @else {
                      <p class="picker-message">
                        {{
                          clients().length
                            ? 'No hay coincidencias.'
                            : 'No hay clientes disponibles.'
                        }}
                      </p>
                    }
                  </div>
                </div>
                @if (selectedClient) {
                  <p class="inline-note" role="status">
                    Seleccionado: {{ selectedClient.nombre }} {{ selectedClient.apellidos }} ·
                    {{ selectedClient.numeroCliente }}
                  </p>
                }
                @if (!selectedClient) {
                  <button
                    type="button"
                    class="secondary-button"
                    (click)="showCreateClient.set(!showCreateClient())"
                  >
                    {{ showCreateClient() ? 'Cerrar alta de cliente' : '+ Crear cliente' }}
                  </button>
                }
                @if (showCreateClient()) {
                  <div class="pending-panel" role="status">
                    <strong>Alta de cliente</strong>
                    <p>
                      El formulario permanecerá deshabilitado hasta configurar el endpoint de
                      creación de clientes.
                    </p>
                    <div class="order-fields">
                      <div class="form-field">
                        <label for="new-client-number">Número de cliente</label>
                        <input id="new-client-number" disabled placeholder="Se asignará al crear" />
                      </div>
                      <div class="form-field">
                        <label for="new-client-name">Nombre</label>
                        <input id="new-client-name" disabled />
                      </div>
                      <div class="form-field">
                        <label for="new-client-surname">Apellidos</label>
                        <input id="new-client-surname" disabled />
                      </div>
                      <div class="form-field">
                        <label for="new-client-email">Email</label>
                        <input id="new-client-email" type="email" disabled />
                      </div>
                    </div>
                    <button type="button" class="secondary-button" disabled>
                      Guardar cliente · Próximamente
                    </button>
                  </div>
                }
              </section>

              <section class="order-section" aria-labelledby="employee-heading">
                <div class="section-heading">
                  <span class="section-number">03</span>
                  <div>
                    <h2 id="employee-heading">Empleado responsable</h2>
                    <p>Busca por número, nombre o apellidos.</p>
                  </div>
                </div>
                <div class="form-field picker">
                  <label for="employee-search">Buscar empleado</label>
                  <input
                    id="employee-search"
                    type="search"
                    [value]="employeeSearch()"
                    (input)="updateEmployeeSearch($event)"
                    placeholder="Ej. E-102 o Ana López"
                  />
                  <div class="picker-results" id="employee-results">
                    @if (loadingEmployees()) {
                      <p class="picker-message" role="status">Cargando empleados...</p>
                    } @else if (employeesError()) {
                      <p class="notice-error" role="alert">
                        {{ employeesError() }}
                        <button type="button" class="text-button" (click)="loadEmployees()">
                          Reintentar
                        </button>
                      </p>
                    } @else if (filteredEmployees.length) {
                      <table class="picker-table" aria-label="Resultados de empleados">
                        <thead>
                          <tr>
                            <th scope="col">Empleado</th>
                            <th scope="col">Número</th>
                          </tr>
                        </thead>
                        <tbody>
                          @for (employee of filteredEmployees; track employee.numeroEmpleado) {
                            <tr
                              [class.picker-row-selected]="
                                form.controls.numeroEmpleado.value === employee.numeroEmpleado
                              "
                            >
                              <td>
                                <button
                                  type="button"
                                  class="picker-table-select"
                                  (click)="selectEmployee(employee)"
                                >
                                  {{ employee.nombre }} {{ employee.apellidos }}
                                </button>
                              </td>
                              <td>{{ employee.numeroEmpleado }}</td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    } @else {
                      <p class="picker-message">
                        {{
                          employees().length
                            ? 'No hay coincidencias.'
                            : 'No hay empleados disponibles.'
                        }}
                      </p>
                    }
                  </div>
                </div>
                @if (selectedEmployee) {
                  <p class="inline-note" role="status">
                    Seleccionado: {{ selectedEmployee.nombre }} {{ selectedEmployee.apellidos }} ·
                    {{ selectedEmployee.numeroEmpleado }}
                  </p>
                }
              </section>

              <section class="order-section" aria-labelledby="device-heading">
                <div class="section-heading">
                  <span class="section-number">04</span>
                  <div>
                    <h2 id="device-heading">Dispositivo</h2>
                    <p>Selecciona uno de los dispositivos asociados al cliente.</p>
                  </div>
                </div>
                @if (!selectedClient) {
                  <div class="empty-state">
                    <p>Primero selecciona un cliente para consultar sus dispositivos.</p>
                  </div>
                } @else if (selectedClient.dispositivos?.length) {
                  <div class="device-list" role="group" aria-label="Dispositivos del cliente">
                    @for (device of selectedClient.dispositivos; track device.numeroDispositivo) {
                      <button
                        type="button"
                        class="device-option"
                        [class.device-option-selected]="
                          selectedDevice()?.numeroDispositivo === device.numeroDispositivo
                        "
                        [attr.aria-pressed]="
                          selectedDevice()?.numeroDispositivo === device.numeroDispositivo
                        "
                        (click)="selectDevice(device)"
                      >
                        <strong>{{ device.tipo }} · {{ device.numeroDispositivo }}</strong>
                        <span>
                          {{ device.marca || 'Marca no indicada' }}
                          {{ device.modelo ? '· ' + device.modelo : '' }}
                        </span>
                        <span>
                          {{
                            device.numSerie
                              ? 'N.º serie: ' + device.numSerie
                              : 'Sin número de serie'
                          }}
                        </span>
                      </button>
                    }
                  </div>
                } @else {
                  <div class="empty-state">
                    <p>Este cliente no tiene dispositivos disponibles en el listado.</p>
                  </div>
                }
                @if (selectedClient) {
                  @if (selectedDevice()) {
                    <p class="inline-note" role="status">
                      Seleccionado: {{ selectedDevice()?.tipo }} ·
                      {{ selectedDevice()?.numeroDispositivo }}
                    </p>
                  }
                  <button
                    type="button"
                    class="secondary-button"
                    (click)="showAddDevice.set(!showAddDevice())"
                  >
                    {{ showAddDevice() ? 'Cerrar opción' : '+ Añadir dispositivo al cliente' }}
                  </button>
                  @if (showAddDevice()) {
                    <div class="pending-panel" role="status">
                      <strong>Añadir dispositivo a {{ selectedClient.nombre }}</strong>
                      <p>
                        El formulario permanecerá deshabilitado hasta configurar el endpoint para
                        crear y asociar dispositivos.
                      </p>
                      <div class="order-fields">
                        <div class="form-field">
                          <label for="new-device-number">Número de dispositivo</label>
                          <input id="new-device-number" disabled />
                        </div>
                        <div class="form-field">
                          <label for="new-device-type">Tipo</label>
                          <input id="new-device-type" disabled />
                        </div>
                        <div class="form-field">
                          <label for="new-device-brand">Marca</label>
                          <input id="new-device-brand" disabled />
                        </div>
                        <div class="form-field">
                          <label for="new-device-model">Modelo</label>
                          <input id="new-device-model" disabled />
                        </div>
                      </div>
                      <button type="button" class="secondary-button" disabled>
                        Guardar dispositivo · Próximamente
                      </button>
                    </div>
                  }
                }
              </section>

              <div class="form-actions">
                <a routerLink="/ordenes-trabajo">Cancelar</a>
                <button
                  type="submit"
                  [disabled]="
                    saving() ||
                    form.invalid ||
                    !selectedClient ||
                    !selectedEmployee ||
                    !selectedDevice()
                  "
                >
                  {{ saving() ? 'Creando…' : 'Crear orden' }}
                </button>
              </div>
            </form>
          }
        </main>
      </section>
    </div>
  `,
})
export class CrearOrdenTrabajoPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly createOrderUseCase = inject(CreateOrdenTrabajoUseCase);
  private readonly listClientsUseCase = inject(ListClientesUseCase);
  private readonly listEmployeesUseCase = inject(ListEmpleadosUseCase);

  readonly Estado = Estado;
  readonly profile = this.session.profile;
  readonly saving = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  readonly createdOrder = signal('');
  readonly clients = signal<Cliente[]>([]);
  readonly employees = signal<Empleado[]>([]);
  readonly loadingClients = signal(false);
  readonly loadingEmployees = signal(false);
  readonly clientsError = signal('');
  readonly employeesError = signal('');
  readonly clientSearch = signal('');
  readonly employeeSearch = signal('');
  readonly selectedDevice = signal<Dispositivo | null>(null);
  readonly showCreateClient = signal(false);
  readonly showAddDevice = signal(false);

  readonly form = this.fb.nonNullable.group({
    descripcion: ['', Validators.required],
    fechaEntrega: ['', Validators.required],
    estado: [Estado.PENDIENTE, Validators.required],
    numeroCliente: ['', Validators.required],
    nombreCliente: ['', Validators.required],
    numeroEmpleado: ['', Validators.required],
    nombreEmpleado: ['', Validators.required],
    dispositivo: this.fb.nonNullable.group({
      numeroDispositivo: ['', Validators.required],
      tipo: ['', Validators.required],
      fechaRegistro: ['', Validators.required],
    }),
  });

  ngOnInit(): void {
    void this.loadClients();
    void this.loadEmployees();
  }

  get selectedClient(): Cliente | null {
    return (
      this.clients().find(
        (client) => client.numeroCliente === this.form.controls.numeroCliente.value,
      ) ?? null
    );
  }

  get selectedEmployee(): Empleado | null {
    return (
      this.employees().find(
        (employee) => employee.numeroEmpleado === this.form.controls.numeroEmpleado.value,
      ) ?? null
    );
  }

  get filteredClients(): Cliente[] {
    const query = this.normalize(this.clientSearch());
    if (!query) return this.clients();
    return this.clients().filter((client) =>
      this.normalize(`${client.numeroCliente} ${client.nombre} ${client.apellidos}`).includes(
        query,
      ),
    );
  }

  get filteredEmployees(): Empleado[] {
    const query = this.normalize(this.employeeSearch());
    if (!query) return this.employees();
    return this.employees().filter((employee) =>
      this.normalize(
        `${employee.numeroEmpleado} ${employee.nombre} ${employee.apellidos}`,
      ).includes(query),
    );
  }

  async loadClients(): Promise<void> {
    this.loadingClients.set(true);
    this.clientsError.set('');
    try {
      this.clients.set(await firstValueFrom(this.listClientsUseCase.execute()));
    } catch (error: unknown) {
      this.clientsError.set(
        error instanceof Error ? error.message : 'No se pudo cargar el listado de clientes.',
      );
    } finally {
      this.loadingClients.set(false);
    }
  }

  async loadEmployees(): Promise<void> {
    this.loadingEmployees.set(true);
    this.employeesError.set('');
    try {
      this.employees.set(await firstValueFrom(this.listEmployeesUseCase.execute()));
    } catch (error: unknown) {
      this.employeesError.set(
        error instanceof Error ? error.message : 'No se pudo cargar el listado de empleados.',
      );
    } finally {
      this.loadingEmployees.set(false);
    }
  }

  updateClientSearch(event: Event): void {
    this.clientSearch.set((event.target as HTMLInputElement).value);
  }

  updateEmployeeSearch(event: Event): void {
    this.employeeSearch.set((event.target as HTMLInputElement).value);
  }

  selectClient(client: Cliente): void {
    this.form.controls.numeroCliente.setValue(client.numeroCliente);
    this.form.controls.nombreCliente.setValue(`${client.nombre} ${client.apellidos}`);
    this.clientSearch.set('');
    this.showCreateClient.set(false);
    this.selectedDevice.set(null);
    this.showAddDevice.set(false);
    this.form.controls.dispositivo.reset({
      numeroDispositivo: '',
      tipo: '',
      fechaRegistro: '',
    });
  }

  selectEmployee(employee: Empleado): void {
    this.form.controls.numeroEmpleado.setValue(employee.numeroEmpleado);
    this.form.controls.nombreEmpleado.setValue(`${employee.nombre} ${employee.apellidos}`);
    this.employeeSearch.set('');
  }

  selectDevice(device: Dispositivo): void {
    this.selectedDevice.set(device);
    this.form.controls.dispositivo.setValue({
      numeroDispositivo: device.numeroDispositivo,
      tipo: device.tipo,
      fechaRegistro: device.fechaRegistro,
    });
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLocaleLowerCase();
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

  async createOrder(): Promise<void> {
    const client = this.selectedClient;
    const employee = this.selectedEmployee;
    const device = this.selectedDevice();
    if (this.form.invalid || !client || !employee || !device) {
      this.form.markAllAsTouched();
      if (!device) this.error.set('Selecciona un dispositivo del cliente antes de continuar.');
      return;
    }
    if (!isPositiveId(client.id) || !isPositiveId(employee.id) || !isPositiveId(device.id)) {
      this.error.set(
        'No se pudieron obtener los identificadores del cliente, empleado o dispositivo. Recarga los listados e inténtalo de nuevo.',
      );
      return;
    }

    this.saving.set(true);
    this.error.set('');
    const formValue = this.form.getRawValue();

    try {
      const order = await firstValueFrom(
        this.createOrderUseCase.execute({
          descripcion: formValue.descripcion,
          fechaEntrega: formValue.fechaEntrega,
          estado: formValue.estado,
          clienteId: client.id,
          dispositivoId: device.id,
          empleadoId: employee.id,
        }),
      );
      this.createdOrder.set(order.numeroOrden);
    } catch (error: unknown) {
      this.error.set(getOrderCreationErrorMessage(error));
    } finally {
      this.saving.set(false);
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

function getOrderCreationErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    if (typeof body === 'string' && body.trim()) return body;
    if (typeof body === 'object' && body !== null) {
      for (const key of ['message', 'detail', 'error']) {
        const message = (body as Record<string, unknown>)[key];
        if (typeof message === 'string' && message.trim()) {
          return `HTTP ${error.status}: ${message}`;
        }
      }
    }
    return error.message || `Error HTTP ${error.status} al crear la orden.`;
  }

  return error instanceof Error ? error.message : 'No se pudo crear la orden.';
}

function isPositiveId(value: number | undefined): value is number {
  return value !== undefined && Number.isSafeInteger(value) && value > 0;
}
