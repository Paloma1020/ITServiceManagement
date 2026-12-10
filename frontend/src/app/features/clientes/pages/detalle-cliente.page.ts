import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { DeleteClienteDispositivoUseCase } from '../../../application/use-cases/clientes/delete-cliente-dispositivo.use-case';
import { GetClienteUseCase } from '../../../application/use-cases/clientes/get-cliente.use-case';
import { RegisterClienteDispositivoUseCase } from '../../../application/use-cases/clientes/register-cliente-dispositivo.use-case';
import { UpdateClienteUseCase } from '../../../application/use-cases/clientes/update-cliente.use-case';
import { UpdateDispositivoUseCase } from '../../../application/use-cases/dispositivos/update-dispositivo.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { Cliente } from '../../../domain/entities/cliente';
import { Dispositivo } from '../../../domain/entities/dispositivo';
import { Estado } from '../../../domain/enums/estado';
import { UserRole } from '../../../domain/enums/user-role';
import { ActualizarDispositivo } from '../../../domain/models/actualizar-dispositivo.model';
import { RegistrarDispositivo } from '../../../domain/models/registrar-dispositivo.model';
import { ActualizarCliente } from '../../../domain/models/registro-cliente.model';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, WorkspaceLayoutComponent],
  template: `
    <app-workspace-layout>
      <main class="dashboard-content">
        <a class="record-back-link" routerLink="/clientes/listaclientes"> ← Volver a clientes </a>
        <span class="eyebrow">GESTIÓN DE CLIENTES</span>
        <div class="dashboard-title-row">
          <div>
            <h1>Detalle del cliente</h1>
            <p>Consulta la información del cliente y sus dispositivos asociados.</p>
          </div>
          <span class="welcome-icon" aria-hidden="true">◎</span>
        </div>

        @if (error()) {
          <div class="notice notice-error records-error" role="alert">
            <span>{{ error() }}</span>
            <button class="records-retry" type="button" (click)="loadClient()">Reintentar</button>
          </div>
        } @else if (loading()) {
          <p class="records-state" role="status">Cargando cliente…</p>
        } @else if (client(); as item) {
          <article class="record-detail" aria-label="Información del cliente">
            <section class="record-detail-section" aria-labelledby="client-info-title">
              <h2 id="client-info-title">{{ item.nombre }} {{ item.apellidos }}</h2>
              <dl>
                <dt>Número de cliente</dt>
                <dd>{{ item.numeroCliente }}</dd>
                <dt>Nombre</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      aria-label="Nombre"
                      [formControl]="form.controls.nombre"
                    />
                  } @else {
                    {{ item.nombre }}
                  }
                </dd>
                <dt>Apellidos</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      aria-label="Apellidos"
                      [formControl]="form.controls.apellidos"
                    />
                  } @else {
                    {{ item.apellidos }}
                  }
                </dd>
                <dt>Email</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      type="email"
                      aria-label="Email"
                      [formControl]="form.controls.email"
                    />
                  } @else {
                    {{ item.email || '—' }}
                  }
                </dd>
                <dt>Fecha de nacimiento</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      type="date"
                      aria-label="Fecha de nacimiento"
                      [formControl]="form.controls.fechaNacimiento"
                    />
                  } @else {
                    {{ item.fechaNacimiento }}
                  }
                </dd>
                <dt>Teléfono</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      type="tel"
                      aria-label="Teléfono"
                      [formControl]="form.controls.telefono"
                    />
                  } @else {
                    {{ item.telefono || '—' }}
                  }
                </dd>
                <dt>Teléfono empresa</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      type="tel"
                      aria-label="Teléfono empresa"
                      [formControl]="form.controls.telefonoEmpresa"
                    />
                  } @else {
                    {{ item.telefonoEmpresa || '—' }}
                  }
                </dd>
                <dt>Dirección</dt>
                <dd>
                  @if (editing()) {
                    <input
                      class="record-edit-field"
                      aria-label="Dirección"
                      [formControl]="form.controls.direccion"
                    />
                  } @else {
                    {{ item.direccion || '—' }}
                  }
                </dd>
              </dl>
              @if (updateError()) {
                <p class="notice notice-error" role="alert">{{ updateError() }}</p>
              }
              @if (updateSuccess()) {
                <p class="notice notice-success" role="status">{{ updateSuccess() }}</p>
              }
              <div class="record-detail-actions">
                @if (!editing()) {
                  <button
                    class="button button-primary"
                    type="button"
                    (click)="editClient(item)"
                    [disabled]="saving()"
                  >
                    Editar cliente
                  </button>
                } @else {
                  <button
                    class="button"
                    type="button"
                    (click)="cancelEdit(item)"
                    [disabled]="saving()"
                  >
                    Cancelar
                  </button>
                  <button
                    class="button button-primary"
                    type="button"
                    (click)="saveClient(item)"
                    [disabled]="saving()"
                  >
                    {{ saving() ? 'Guardando...' : 'Guardar' }}
                  </button>
                }
              </div>
            </section>
            <section class="record-detail-section" aria-labelledby="client-devices-title">
              <div class="device-section-heading">
                <h2 id="client-devices-title">
                  Dispositivos ({{ item.dispositivos?.length ?? 0 }})
                </h2>
                <button
                  class="button button-primary"
                  type="button"
                  (click)="toggleDeviceForm()"
                  [disabled]="
                    registeringDevice() ||
                    deletingDevice() !== null ||
                    savingDevice() !== null ||
                    editingDeviceId() !== null ||
                    confirmingDeleteDevice() !== null
                  "
                >
                  {{ showAddDeviceForm() ? 'Cancelar' : 'Añadir dispositivo' }}
                </button>
              </div>
              @if (deviceError()) {
                <p class="notice notice-error" role="alert">{{ deviceError() }}</p>
              }
              @if (deviceSuccess()) {
                <p class="notice notice-success" role="status">{{ deviceSuccess() }}</p>
              }
              @if (showAddDeviceForm()) {
                <form class="device-form" [formGroup]="deviceForm" (ngSubmit)="addDevice()">
                  <div class="device-form-grid">
                    <label class="device-form-field">
                      <span>Tipo</span>
                      <input formControlName="tipo" required />
                    </label>
                    <label class="device-form-field">
                      <span>Marca</span>
                      <input formControlName="marca" />
                    </label>
                    <label class="device-form-field">
                      <span>Modelo</span>
                      <input formControlName="modelo" />
                    </label>
                    <label class="device-form-field">
                      <span>Número de serie</span>
                      <input formControlName="numSerie" />
                    </label>
                    <label class="device-form-field device-form-field-wide">
                      <span>Descripción</span>
                      <textarea formControlName="descripcion"></textarea>
                    </label>
                  </div>
                  <div class="device-form-actions">
                    <button
                      class="button"
                      type="button"
                      (click)="toggleDeviceForm()"
                      [disabled]="registeringDevice()"
                    >
                      Cancelar
                    </button>
                    <button
                      class="button button-primary"
                      type="submit"
                      [disabled]="registeringDevice()"
                    >
                      {{ registeringDevice() ? 'Añadiendo...' : 'Guardar dispositivo' }}
                    </button>
                  </div>
                </form>
              }
              @for (
                device of item.dispositivos ?? [];
                track device.id ?? device.numeroDispositivo
              ) {
                <article class="record-detail-item">
                  <header class="device-card-heading">
                    <h3>{{ device.tipo }} · {{ device.numeroDispositivo }}</h3>
                    <div class="device-card-actions">
                      @if (editingDeviceId() === device.id) {
                        <button
                          class="button"
                          type="button"
                          (click)="cancelDeviceEdit()"
                          [disabled]="savingDevice() !== null"
                        >
                          Cancelar
                        </button>
                        <button
                          class="button button-primary"
                          type="button"
                          (click)="saveDevice(device)"
                          [disabled]="savingDevice() !== null"
                        >
                          {{ savingDevice() === device.id ? 'Guardando...' : 'Guardar' }}
                        </button>
                      } @else {
                        <button
                          class="button"
                          type="button"
                          (click)="editDevice(device)"
                          [disabled]="
                            !hasDeviceId(device) ||
                            savingDevice() !== null ||
                            deletingDevice() !== null ||
                            registeringDevice() ||
                            editingDeviceId() !== null ||
                            showAddDeviceForm() ||
                            confirmingDeleteDevice() !== null
                          "
                        >
                          Editar
                        </button>
                      }
                      <button
                        class="device-remove-button"
                        type="button"
                        [attr.aria-label]="'Eliminar dispositivo ' + device.numeroDispositivo"
                        [disabled]="
                          deletingDevice() !== null ||
                          registeringDevice() ||
                          savingDevice() !== null ||
                          editingDeviceId() !== null ||
                          showAddDeviceForm()
                        "
                        (click)="requestDeleteDevice(device)"
                      >
                        ×
                      </button>
                    </div>
                  </header>
                  @if (confirmingDeleteDevice()?.numeroDispositivo === device.numeroDispositivo) {
                    @if (hasDeviceId(device)) {
                      <div
                        class="device-delete-warning"
                        role="group"
                        aria-label="Confirmar eliminación"
                      >
                        <p>
                          Advertencia: se va a eliminar el dispositivo
                          {{ device.numeroDispositivo }}. Esta acción no se puede deshacer.
                        </p>
                        <button
                          class="button"
                          type="button"
                          (click)="cancelDeleteDevice()"
                          [disabled]="deletingDevice() !== null"
                        >
                          Cancelar
                        </button>
                        <button
                          class="button device-delete-confirm"
                          type="button"
                          (click)="deleteDevice(device)"
                          [disabled]="deletingDevice() !== null"
                        >
                          {{
                            deletingDevice() === device.id
                              ? 'Eliminando...'
                              : 'Confirmar eliminación'
                          }}
                        </button>
                      </div>
                    } @else {
                      <div
                        class="device-delete-warning"
                        role="group"
                        aria-label="Eliminar dispositivo"
                      >
                        <p class="notice notice-error" role="alert">
                          No se puede eliminar este dispositivo porque el backend no devolvió un ID
                          numérico válido.
                        </p>
                        <button class="button" type="button" (click)="cancelDeleteDevice()">
                          Cerrar
                        </button>
                      </div>
                    }
                  }
                  <dl>
                    <dt>Estado</dt>
                    <dd>
                      @if (editingDeviceId() === device.id) {
                        <select
                          class="record-edit-field"
                          aria-label="Estado"
                          [formControl]="deviceEditForm.controls.estado"
                        >
                          <option [value]="Estado.PENDIENTE">Pendiente</option>
                          <option [value]="Estado.EN_PROCESO">En proceso</option>
                          <option [value]="Estado.FINALIZADO">Finalizado</option>
                          <option [value]="Estado.REPARADO">Reparado</option>
                          <option [value]="Estado.ENTREGADO">Entregado</option>
                          <option [value]="Estado.CANCELADO">Cancelado</option>
                        </select>
                      } @else {
                        {{ device.estado || '—' }}
                      }
                    </dd>
                    <dt>Marca</dt>
                    <dd>
                      @if (editingDeviceId() === device.id) {
                        <input
                          class="record-edit-field"
                          aria-label="Marca"
                          [formControl]="deviceEditForm.controls.marca"
                        />
                      } @else {
                        {{ device.marca || '—' }}
                      }
                    </dd>
                    <dt>Modelo</dt>
                    <dd>
                      @if (editingDeviceId() === device.id) {
                        <input
                          class="record-edit-field"
                          aria-label="Modelo"
                          [formControl]="deviceEditForm.controls.modelo"
                        />
                      } @else {
                        {{ device.modelo || '—' }}
                      }
                    </dd>
                    <dt>Tipo</dt>
                    <dd>
                      @if (editingDeviceId() === device.id) {
                        <input
                          class="record-edit-field"
                          aria-label="Tipo"
                          [formControl]="deviceEditForm.controls.tipo"
                        />
                      } @else {
                        {{ device.tipo }}
                      }
                    </dd>
                    <dt>Número de serie</dt>
                    <dd>
                      @if (editingDeviceId() === device.id) {
                        <input
                          class="record-edit-field"
                          aria-label="Número de serie"
                          [formControl]="deviceEditForm.controls.numSerie"
                        />
                      } @else {
                        {{ device.numSerie || '—' }}
                      }
                    </dd>
                    <dt>Fecha de registro</dt>
                    <dd>{{ device.fechaRegistro }}</dd>
                    <dt>Descripción</dt>
                    <dd>
                      @if (editingDeviceId() === device.id) {
                        <textarea
                          class="record-edit-field device-description-edit"
                          aria-label="Descripción"
                          [formControl]="deviceEditForm.controls.descripcion"
                        ></textarea>
                      } @else {
                        {{ device.descripcion || '—' }}
                      }
                    </dd>
                  </dl>
                </article>
              } @empty {
                <p class="records-state">Este cliente no tiene dispositivos asociados.</p>
              }
            </section>
          </article>
        }
      </main>
    </app-workspace-layout>
  `,
  styles: [
    `
      .record-back-link {
        display: inline-block;
        margin-bottom: 1rem;
      }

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

      .record-detail-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin-top: 1.25rem;
      }

      .record-edit-field {
        width: min(100%, 24rem);
        min-height: 2.5rem;
        padding: 0.5rem 0.65rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.5rem;
        font: inherit;
      }

      .record-detail-item {
        padding: 1rem 0;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .record-detail-item:first-of-type {
        border-top: 0;
      }

      .device-section-heading,
      .device-card-heading,
      .device-card-actions,
      .device-form-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .device-section-heading {
        flex-wrap: wrap;
        margin-bottom: 1rem;
      }

      .device-section-heading h2 {
        margin: 0;
      }

      .device-card-heading h3 {
        margin: 0;
      }

      .device-card-heading {
        margin-bottom: 0.75rem;
      }

      .device-card-actions {
        justify-content: flex-end;
        flex-wrap: wrap;
      }

      .device-description-edit {
        min-height: 5rem;
        resize: vertical;
      }

      .device-form {
        margin-bottom: 1.25rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.75rem;
      }

      .device-form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }

      .device-form-field {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 0.45rem;
        color: var(--color-text-muted, #6b7280);
      }

      .device-form-field-wide {
        grid-column: 1 / -1;
      }

      .device-form-field input,
      .device-form-field textarea {
        width: 100%;
        min-width: 0;
        min-height: 2.5rem;
        padding: 0.5rem 0.65rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.5rem;
        background: white;
        color: var(--color-ink, #193b38);
        font: inherit;
      }

      .device-form-field textarea {
        min-height: 5rem;
        resize: vertical;
      }

      .device-form-actions {
        justify-content: flex-end;
        margin-top: 1rem;
      }

      .device-delete-warning {
        margin: 0 0 1rem;
        padding: 1rem;
        border: 1px solid var(--color-danger, #a83b3b);
        border-radius: 0.65rem;
        background: #fff7f7;
      }

      .device-delete-warning p {
        margin: 0 0 0.75rem;
      }

      .device-delete-confirm {
        color: white;
        background: var(--color-danger, #a83b3b);
        border-color: var(--color-danger, #a83b3b);
      }

      .device-remove-button {
        display: inline-grid;
        width: 1.75rem;
        height: 1.75rem;
        flex: 0 0 auto;
        place-items: center;
        padding: 0;
        color: var(--color-muted);
        border: 0;
        border-radius: 50%;
        background: transparent;
        font-size: 1.25rem;
        line-height: 1;
        cursor: pointer;
      }

      .device-remove-button:hover:not(:disabled) {
        color: var(--color-danger, #a32626);
        background: #f8eeee;
      }

      .device-remove-button:disabled {
        cursor: wait;
        opacity: 0.6;
      }

      .device-remove-button:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
      }

      @media (max-width: 640px) {
        .record-detail-section dl {
          grid-template-columns: 1fr;
          gap: 0.35rem;
        }

        .record-detail-section dd {
          margin-bottom: 0.65rem;
        }

        .device-form-grid {
          grid-template-columns: 1fr;
        }

        .device-form-field-wide {
          grid-column: auto;
        }

        .device-form-actions {
          align-items: stretch;
          flex-direction: column-reverse;
        }
      }
    `,
  ],
})
export class DetalleClientePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly getCliente = inject(GetClienteUseCase);
  private readonly updateCliente = inject(UpdateClienteUseCase);
  private readonly registerDevice = inject(RegisterClienteDispositivoUseCase);
  private readonly deleteDeviceUseCase = inject(DeleteClienteDispositivoUseCase);
  private readonly updateDeviceUseCase = inject(UpdateDispositivoUseCase);
  private readonly builder = inject(FormBuilder).nonNullable;

  readonly profile = this.session.profile;
  readonly Estado = Estado;
  readonly client = signal<Cliente | null>(null);
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');
  readonly editing = signal(false);
  readonly saving = signal(false);
  readonly updateError = signal('');
  readonly updateSuccess = signal('');
  readonly showAddDeviceForm = signal(false);
  readonly registeringDevice = signal(false);
  readonly deletingDevice = signal<number | null>(null);
  readonly confirmingDeleteDevice = signal<Dispositivo | null>(null);
  readonly editingDeviceId = signal<number | null>(null);
  readonly savingDevice = signal<number | null>(null);
  readonly deviceError = signal('');
  readonly deviceSuccess = signal('');
  readonly form = this.builder.group({
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    fechaNacimiento: ['', Validators.required],
    telefono: ['', Validators.required],
    telefonoEmpresa: [''],
    direccion: ['', Validators.required],
  });
  readonly deviceForm = this.builder.group({
    tipo: ['', Validators.required],
    estado: [''],
    marca: [''],
    modelo: [''],
    numSerie: [''],
    descripcion: [''],
  });
  readonly deviceEditForm = this.builder.group({
    tipo: ['', Validators.required],
    estado: this.builder.control(Estado.PENDIENTE, Validators.required),
    marca: [''],
    modelo: [''],
    numSerie: [''],
    descripcion: [''],
  });

  private get clientId(): number | null {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam || !/^[1-9]\d*$/.test(idParam)) return null;
    const id = Number(idParam);
    return Number.isSafeInteger(id) ? id : null;
  }

  get roleLabel(): string {
    return this.session.role() === UserRole.ADMIN ? 'Administrador' : 'Empleado';
  }

  get dashboardRoute(): string[] {
    return this.session.role() === UserRole.ADMIN ? ['/admin/dashboard'] : ['/employee/dashboard'];
  }

  hasDeviceId(device: Dispositivo): boolean {
    return device.id !== undefined && Number.isSafeInteger(device.id) && device.id > 0;
  }

  toggleDeviceForm(): void {
    if (
      this.registeringDevice() ||
      this.deletingDevice() !== null ||
      this.savingDevice() !== null ||
      this.editingDeviceId() !== null ||
      this.confirmingDeleteDevice() !== null
    ) {
      return;
    }
    this.showAddDeviceForm.update((showing) => !showing);
    this.deviceForm.reset();
    this.deviceError.set('');
    this.deviceSuccess.set('');
  }

  async addDevice(): Promise<void> {
    const idCliente = this.clientId;
    if (idCliente === null) {
      this.deviceError.set(
        'No se puede registrar el dispositivo porque falta un ID de cliente válido.',
      );
      return;
    }

    if (this.deviceForm.invalid || !this.deviceForm.controls.tipo.value.trim()) {
      this.deviceForm.markAllAsTouched();
      this.deviceError.set('El tipo de dispositivo es obligatorio.');
      return;
    }

    const values = this.deviceForm.getRawValue();
    const data: RegistrarDispositivo = {
      tipo: values.tipo.trim(),
      ...(values.marca.trim() ? { marca: values.marca.trim() } : {}),
      ...(values.modelo.trim() ? { modelo: values.modelo.trim() } : {}),
      ...(values.numSerie.trim() ? { numSerie: values.numSerie.trim() } : {}),
      ...(values.descripcion.trim() ? { descripcion: values.descripcion.trim() } : {}),
    };

    this.registeringDevice.set(true);
    this.deviceError.set('');
    this.deviceSuccess.set('');
    try {
      await firstValueFrom(this.registerDevice.execute(idCliente, data));
      this.showAddDeviceForm.set(false);
      this.deviceForm.reset();
      this.deviceSuccess.set('Dispositivo añadido correctamente.');
      try {
        this.client.set(await firstValueFrom(this.getCliente.execute(idCliente)));
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Error desconocido al recargar el cliente.';
        this.deviceError.set(
          `El dispositivo se registró, pero no se pudo actualizar la lista: ${message}`,
        );
      }
    } catch (error: unknown) {
      this.deviceError.set(
        error instanceof Error ? error.message : 'No se pudo registrar el dispositivo.',
      );
    } finally {
      this.registeringDevice.set(false);
    }
  }

  requestDeleteDevice(device: Dispositivo): void {
    this.deviceError.set('');
    this.deviceSuccess.set('');
    this.confirmingDeleteDevice.set(device);
  }

  editDevice(device: Dispositivo): void {
    const id = device.id;
    if (id === undefined || !this.hasDeviceId(device)) {
      this.deviceError.set(
        'No se puede actualizar el dispositivo porque falta un ID numérico válido.',
      );
      return;
    }
    if (
      this.registeringDevice() ||
      this.deletingDevice() !== null ||
      this.savingDevice() !== null ||
      this.showAddDeviceForm() ||
      this.confirmingDeleteDevice() !== null
    ) {
      return;
    }

    this.deviceEditForm.reset({
      tipo: device.tipo,
      estado: device.estado ?? Estado.PENDIENTE,
      marca: device.marca ?? '',
      modelo: device.modelo ?? '',
      numSerie: device.numSerie ?? '',
      descripcion: device.descripcion ?? '',
    });
    this.deviceError.set('');
    this.deviceSuccess.set('');
    this.editingDeviceId.set(id);
  }

  cancelDeviceEdit(): void {
    if (this.savingDevice() !== null) return;
    this.editingDeviceId.set(null);
    this.deviceEditForm.reset();
    this.deviceError.set('');
    this.deviceSuccess.set('');
  }

  async saveDevice(device: Dispositivo): Promise<void> {
    const id = device.id;
    if (id === undefined || !this.hasDeviceId(device)) {
      this.deviceError.set(
        'No se puede actualizar el dispositivo porque falta un ID numérico válido.',
      );
      return;
    }
    if (this.editingDeviceId() !== id) return;
    if (this.deviceEditForm.invalid || !this.deviceEditForm.controls.tipo.value.trim()) {
      this.deviceEditForm.markAllAsTouched();
      this.deviceError.set('El tipo de dispositivo es obligatorio.');
      return;
    }

    const values = this.deviceEditForm.getRawValue();
    const data: ActualizarDispositivo = {
      tipo: values.tipo.trim(),
      estado: values.estado,
      marca: values.marca.trim(),
      modelo: values.modelo.trim(),
      numSerie: values.numSerie.trim(),
      descripcion: values.descripcion.trim(),
    };

    this.savingDevice.set(id);
    this.deviceError.set('');
    this.deviceSuccess.set('');
    try {
      await firstValueFrom(this.updateDeviceUseCase.execute(id, data));
      this.client.update((current) =>
        current
          ? {
              ...current,
              dispositivos: (current.dispositivos ?? []).map((item) =>
                item.id === id ? { ...item, ...data } : item,
              ),
            }
          : current,
      );
      this.editingDeviceId.set(null);
      this.deviceSuccess.set(`Dispositivo ${device.numeroDispositivo} actualizado correctamente.`);
    } catch (error: unknown) {
      this.deviceError.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el dispositivo.',
      );
    } finally {
      this.savingDevice.set(null);
    }
  }

  cancelDeleteDevice(): void {
    if (this.deletingDevice() !== null) return;
    this.confirmingDeleteDevice.set(null);
    this.deviceError.set('');
  }

  async deleteDevice(device: Dispositivo): Promise<void> {
    const idCliente = this.clientId;
    const idDispositivo = device.id;
    if (idCliente === null) {
      this.deviceError.set(
        'No se puede eliminar el dispositivo porque falta un ID de cliente válido.',
      );
      return;
    }
    if (idDispositivo === undefined || !this.hasDeviceId(device)) {
      this.deviceError.set(
        'No se puede eliminar el dispositivo porque falta un ID numérico válido.',
      );
      return;
    }

    this.deletingDevice.set(idDispositivo);
    this.deviceError.set('');
    this.deviceSuccess.set('');
    try {
      await firstValueFrom(this.deleteDeviceUseCase.execute(idCliente, idDispositivo));
      this.client.update((current) =>
        current
          ? {
              ...current,
              dispositivos: (current.dispositivos ?? []).filter(
                (item) => item.id !== idDispositivo,
              ),
            }
          : current,
      );
      this.confirmingDeleteDevice.set(null);
      this.deviceSuccess.set(`Dispositivo ${device.numeroDispositivo} eliminado correctamente.`);
    } catch (error: unknown) {
      this.deviceError.set(
        error instanceof Error ? error.message : 'No se pudo eliminar el dispositivo.',
      );
    } finally {
      this.deletingDevice.set(null);
    }
  }

  ngOnInit(): void {
    void this.loadClient();
  }

  editClient(client: Cliente): void {
    if (this.clientId === null) {
      this.updateError.set('No se puede actualizar el cliente porque falta un ID numérico válido.');
      return;
    }

    this.form.reset({
      nombre: client.nombre,
      apellidos: client.apellidos,
      email: client.email ?? '',
      fechaNacimiento: client.fechaNacimiento,
      telefono: client.telefono ?? '',
      telefonoEmpresa: client.telefonoEmpresa ?? '',
      direccion: client.direccion ?? '',
    });
    this.updateError.set('');
    this.updateSuccess.set('');
    this.editing.set(true);
  }

  cancelEdit(client: Cliente): void {
    this.form.reset({
      nombre: client.nombre,
      apellidos: client.apellidos,
      email: client.email ?? '',
      fechaNacimiento: client.fechaNacimiento,
      telefono: client.telefono ?? '',
      telefonoEmpresa: client.telefonoEmpresa ?? '',
      direccion: client.direccion ?? '',
    });
    this.editing.set(false);
    this.updateError.set('');
    this.updateSuccess.set('');
  }

  async saveClient(client: Cliente): Promise<void> {
    const id = this.clientId;
    if (id === null) {
      this.updateError.set('No se puede actualizar el cliente porque falta un ID numérico válido.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.updateError.set('Revisa los datos obligatorios y el correo electrónico.');
      return;
    }

    const data: ActualizarCliente = {
      ...this.form.getRawValue(),
      rol: 'CLIENTE',
    };
    this.saving.set(true);
    this.updateError.set('');
    this.updateSuccess.set('');
    try {
      const response = await firstValueFrom(this.updateCliente.execute(id, data));
      const currentClient = this.client() ?? client;
      const updatedClient: Cliente = {
        ...currentClient,
        ...data,
        ...response,
        id: response.id ?? currentClient.id ?? id,
        dispositivos: currentClient.dispositivos,
      };
      this.client.set(updatedClient);
      this.editing.set(false);
      this.updateSuccess.set('Cliente actualizado correctamente.');
    } catch (error: unknown) {
      this.updateError.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el cliente.',
      );
    } finally {
      this.saving.set(false);
    }
  }

  async loadClient(): Promise<void> {
    const id = this.clientId;
    if (id === null) {
      this.error.set('No se ha indicado un ID válido para el cliente.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.client.set(null);
    try {
      this.client.set(await firstValueFrom(this.getCliente.execute(id)));
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cargar el detalle del cliente.',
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
