import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';

import { OrdenTrabajo } from '../../../domain/entities/ordenTrabajo';
import { Dispositivo } from '../../../domain/entities/dispositivo';
import { Empleado } from '../../../domain/entities/empleado';
import { Operacion } from '../../../domain/entities/operacion';
import { Estado } from '../../../domain/enums/estado';
import { GetOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/get-orden-trabajo.use-case';
import { UpdateOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/update-orden-trabajo.use-case';
import { UpdateEstadoOrdenTrabajoUseCase } from '../../../application/use-cases/ordenes-trabajo/update-estado-orden-trabajo.use-case';
import { ListEmpleadosUseCase } from '../../../application/use-cases/empleados/list-empleados.use-case';
import { UpdateDispositivoUseCase } from '../../../application/use-cases/dispositivos/update-dispositivo.use-case';
import { RegisterOperacionUseCase } from '../../../application/use-cases/ordenes-trabajo/register-operacion.use-case';
import { DeleteOperacionUseCase } from '../../../application/use-cases/ordenes-trabajo/delete-operacion.use-case';
import { UpdateOperacionUseCase } from '../../../application/use-cases/operaciones/update-operacion.use-case';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink, ReactiveFormsModule, WorkspaceLayoutComponent],
  styles: [
    `
      .order-detail-card {
        margin-top: 1.5rem;
        padding: 1.5rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 1rem;
        background: var(--color-surface, #fff);
        box-shadow: 0 0.5rem 1.5rem rgb(15 23 42 / 4%);
      }

      .report-section-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1.25rem;
      }

      .report-section-header h2 {
        margin: 0;
      }

      .report-section-header p {
        margin: 0.35rem 0 0;
        color: var(--color-text-muted, #6b7280);
      }

      .report-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem 1.25rem;
      }

      .report-field {
        min-width: 0;
        padding: 0.85rem 0;
        border-bottom: 1px solid var(--color-border, #e5e7eb);
      }

      .report-field-wide {
        grid-column: 1 / -1;
      }

      .report-label {
        display: block;
        margin-bottom: 0.4rem;
        color: var(--color-text-muted, #6b7280);
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.045em;
        text-transform: uppercase;
      }

      .report-value {
        display: block;
        min-height: 1.5rem;
        overflow-wrap: anywhere;
        color: var(--color-text, #1f2937);
        font-weight: 600;
      }

      .report-value-description {
        white-space: pre-wrap;
      }

      .report-status {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.65rem;
      }

      .report-field .report-status select {
        flex: 1;
        width: min(100%, 14rem);
      }

      .operation-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
      }

      .operation-toolbar h2 {
        margin: 0;
      }

      .add-operation-button {
        padding: 0.65rem 1rem;
        border: 0;
        border-radius: 0.5rem;
        background: var(--color-primary, #347b70);
        color: white;
        font: inherit;
        font-weight: 600;
      }

      .add-operation-button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .operation-form {
        margin-top: 1rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.75rem;
        background: #f8fafc;
      }

      .operation-form h3 {
        margin: 0 0 1rem;
      }

      .order-operation {
        padding: 1rem 0;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .order-operation:first-of-type {
        margin-top: 1rem;
      }

      .order-operation h3 {
        margin: 0 0 0.75rem;
      }

      .form-field {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }

      .form-field label {
        font-weight: 500;
        color: var(--color-text-muted, #6b7280);
      }

      .form-field input,
      .form-field select,
      .form-field textarea,
      .report-field input,
      .report-field select,
      .report-field textarea {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.5rem;
        font: inherit;
        box-sizing: border-box;
      }

      .form-field select,
      .report-field select {
        appearance: none;
        background-color: white;
        background-image:
          linear-gradient(45deg, transparent 50%, #6b7280 50%),
          linear-gradient(135deg, #6b7280 50%, transparent 50%);
        background-position:
          calc(100% - 1rem) 50%,
          calc(100% - 0.7rem) 50%;
        background-repeat: no-repeat;
        background-size: 0.35rem 0.35rem;
        cursor: pointer;
        padding-right: 2.5rem;
      }

      .form-field select:focus-visible,
      .report-field select:focus-visible {
        outline: 3px solid rgb(52 123 112 / 25%);
        outline-offset: 2px;
        border-color: var(--color-primary, #347b70);
      }

      .form-field input:disabled,
      .form-field select:disabled,
      .form-field textarea:disabled {
        background: #f3f4f6;
        color: #6b7280;
        cursor: not-allowed;
      }

      .form-field textarea,
      .report-field textarea {
        min-height: 90px;
        resize: vertical;
      }

      .state-control-row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .state-control-row select {
        flex: 1;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 1.5rem;
      }

      .form-actions button {
        padding: 0.75rem 1.25rem;
        border: 0;
        border-radius: 0.5rem;
        cursor: pointer;
        font-weight: 600;
      }

      .form-actions button[type='submit'] {
        background: #2563eb;
        color: white;
      }

      .form-actions button[type='button'] {
        background: #e5e7eb;
        color: #374151;
      }

      .form-actions button.save-action,
      .report-status button.save-action {
        border: 0;
        background: var(--color-primary, #347b70);
        color: white;
      }

      .form-actions button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .notice-error {
        padding: 1rem;
        margin: 1rem 0;
        border-radius: 0.5rem;
        background: #fee2e2;
        color: #991b1b;
      }

      .notice-success {
        padding: 1rem;
        margin: 1rem 0;
        border-radius: 0.5rem;
        background: #dcfce7;
        color: #166534;
      }

      .order-back-link {
        display: inline-block;
        margin-bottom: 1rem;
      }

      @media (max-width: 600px) {
        .order-detail-card {
          padding: 1rem;
        }

        .report-grid {
          grid-template-columns: 1fr;
        }

        .report-field-wide {
          grid-column: auto;
        }

        .report-section-header {
          flex-direction: column;
        }

        .form-actions {
          flex-direction: column;
        }

        .form-actions button {
          width: 100%;
        }
      }
    `,
  ],

  template: `
    <app-workspace-layout>
      <main class="dashboard-content">
        <a class="order-back-link" routerLink="/ordenes-trabajo"> ← Volver a órdenes </a>
        <div>
          <span class="eyebrow">GESTIÓN DE OPERACIONES</span>
        </div>
        <div class="dashboard-title-row">
          <div>
            <h1>Detalle de orden de trabajo</h1>
            <p>Consulta y modifica la información de la orden.</p>
          </div>

          <span class="welcome-icon" aria-hidden="true">▤</span>
        </div>

        @if (loading()) {
          <p class="records-state" role="status">Cargando orden de trabajo...</p>
        } @else if (!loaded()) {
          @if (error()) {
            <div class="notice-error" role="alert">
              {{ error() }}
              <button type="button" (click)="loadOrder()">Reintentar</button>
            </div>
          }
        } @else {
          @if (error()) {
            <div class="notice-error" role="alert">{{ error() }}</div>
          }
          @if (success()) {
            <div class="notice-success" role="status">
              {{ success() }}
            </div>
          }

          <div [formGroup]="form">
            <section class="order-detail-card" aria-labelledby="order-info-heading">
              <header class="report-section-header">
                <div>
                  <h2 id="order-info-heading">Orden de trabajo</h2>
                  <p>Resumen general de la orden y su asignación.</p>
                </div>
              </header>

              <div class="report-grid">
                <div class="report-field">
                  <span class="report-label">Número de orden</span>
                  <strong class="report-value">{{ form.controls.numeroOrden.value || '—' }}</strong>
                </div>

                <div class="report-field">
                  <label class="report-label" for="order-state">Estado</label>
                  <div class="report-status">
                    <select id="order-state" [formControl]="estadoControl">
                      <option [value]="Estado.PENDIENTE">Pendiente</option>
                      <option [value]="Estado.EN_PROCESO">En proceso</option>
                      <option [value]="Estado.REPARADO">Reparado</option>
                      <option [value]="Estado.ENTREGADO">Entregado</option>
                      <option [value]="Estado.FINALIZADO">Finalizado</option>
                      <option [value]="Estado.CANCELADO">Cancelado</option>
                    </select>
                  </div>
                </div>

                <div class="report-field">
                  <span class="report-label">Cliente</span>
                  <strong class="report-value">{{ clientName }}</strong>
                </div>

                <div class="report-field">
                  <span class="report-label">Número de cliente</span>
                  <strong class="report-value">{{ clientNumber }}</strong>
                </div>

                <div class="report-field">
                  <span class="report-label">Fecha de creación</span>
                  <strong class="report-value">
                    {{ orderCreationDate ? (orderCreationDate | date: 'dd/MM/yyyy HH:mm') : '—' }}
                  </strong>
                </div>

                <div class="report-field">
                  <span class="report-label">Última actualización</span>
                  <strong class="report-value">
                    {{ orderUpdateDate ? (orderUpdateDate | date: 'dd/MM/yyyy HH:mm') : '—' }}
                  </strong>
                </div>

                @if (editing()) {
                  <div class="report-field">
                    <label class="report-label" for="order-delivery-date">Fecha de entrega</label>
                    <input id="order-delivery-date" type="date" formControlName="fechaEntrega" />
                  </div>

                  <div class="report-field report-field-wide">
                    <label class="report-label" for="order-description">Descripción</label>
                    <textarea id="order-description" formControlName="descripcion"></textarea>
                  </div>

                  <div class="report-field report-field-wide">
                    <label class="report-label" for="order-employee-id">Empleado asignado</label>
                    <select id="order-employee-id" formControlName="idEmpleado">
                      <option [ngValue]="null" disabled>Selecciona un empleado</option>
                      @for (employee of selectableEmployees; track employee.id) {
                        <option [ngValue]="employee.id">
                          {{ employee.nombre }} {{ employee.apellidos }}
                        </option>
                      }
                    </select>
                    @if (loadingEmployees()) {
                      <span role="status">Cargando empleados...</span>
                    } @else if (employeesError()) {
                      <span class="notice-error" role="alert">
                        {{ employeesError() }}
                        <button type="button" (click)="loadEmployees()">Reintentar</button>
                      </span>
                    } @else if (selectableEmployees.length === 0) {
                      <span class="notice-error" role="alert">
                        El listado no contiene empleados con un ID numérico disponible.
                      </span>
                    }
                  </div>
                } @else {
                  <div class="report-field">
                    <span class="report-label">Fecha de entrega</span>
                    <strong class="report-value">
                      {{ form.controls.fechaEntrega.value || '—' }}
                    </strong>
                  </div>
                  <div class="report-field report-field-wide">
                    <span class="report-label">Descripción</span>
                    <strong class="report-value report-value-description">
                      {{ form.controls.descripcion.value || '—' }}
                    </strong>
                  </div>
                  <div class="report-field report-field-wide">
                    <span class="report-label">Empleado asignado</span>
                    <strong class="report-value">{{ assignedEmployeeName }}</strong>
                  </div>
                }
              </div>

              <div class="form-actions">
                @if (!editing()) {
                  <button type="button" (click)="modificar()" [disabled]="orderId() === null">
                    Editar orden de trabajo
                  </button>
                } @else {
                  <button type="button" (click)="cancelar()" [disabled]="saving() || savingState()">
                    Cancelar
                  </button>
                  <button
                    type="button"
                    class="save-action"
                    (click)="guardar()"
                    [disabled]="
                      saving() ||
                      savingState() ||
                      loadingEmployees() ||
                      employeesError() !== '' ||
                      selectableEmployees.length === 0
                    "
                  >
                    {{ saving() ? 'Guardando...' : 'Guardar' }}
                  </button>
                }
                @if (estadoChanged()) {
                  <button
                    type="button"
                    class="save-action"
                    (click)="guardarEstado()"
                    [disabled]="savingState() || saving()"
                  >
                    {{ savingState() ? 'Guardando...' : 'Guardar estado' }}
                  </button>
                }
              </div>
            </section>

            <section class="order-detail-card" formGroupName="dispositivo">
              <header class="report-section-header">
                <div>
                  <h2>Dispositivo</h2>
                  <p>Identificación y características del dispositivo asociado.</p>
                </div>
              </header>

              <div class="report-grid">
                <div class="report-field">
                  <span class="report-label">Número de dispositivo</span>
                  <strong class="report-value">
                    {{ form.controls.dispositivo.controls.numeroDispositivo.value || '—' }}
                  </strong>
                </div>
                <div class="report-field">
                  <span class="report-label">Tipo</span>
                  @if (editingDevice()) {
                    <input id="device-type" formControlName="tipo" />
                  } @else {
                    <strong class="report-value">
                      {{ form.controls.dispositivo.controls.tipo.value || '—' }}
                    </strong>
                  }
                </div>
                <div class="report-field">
                  <span class="report-label">Fecha de registro</span>
                  <strong class="report-value">{{ deviceRegistrationDate }}</strong>
                </div>
                <div class="report-field">
                  <span class="report-label">Estado</span>
                  @if (editingDevice()) {
                    <select id="device-state" formControlName="estado">
                      <option [value]="Estado.PENDIENTE">Pendiente</option>
                      <option [value]="Estado.EN_PROCESO">En proceso</option>
                      <option [value]="Estado.FINALIZADO">Finalizado</option>
                      <option [value]="Estado.REPARADO">Reparado</option>
                      <option [value]="Estado.ENTREGADO">Entregado</option>
                      <option [value]="Estado.CANCELADO">Cancelado</option>
                    </select>
                  } @else {
                    <strong class="report-value">
                      {{ form.controls.dispositivo.controls.estado.value || 'Pendiente' }}
                    </strong>
                  }
                </div>
                <div class="report-field">
                  <span class="report-label">Marca</span>
                  @if (editingDevice()) {
                    <input id="device-brand" formControlName="marca" />
                  } @else {
                    <strong class="report-value">
                      {{ form.controls.dispositivo.controls.marca.value || '—' }}
                    </strong>
                  }
                </div>
                <div class="report-field">
                  <span class="report-label">Modelo</span>
                  @if (editingDevice()) {
                    <input id="device-model" formControlName="modelo" />
                  } @else {
                    <strong class="report-value">
                      {{ form.controls.dispositivo.controls.modelo.value || '—' }}
                    </strong>
                  }
                </div>
                <div class="report-field">
                  <span class="report-label">Número de serie</span>
                  @if (editingDevice()) {
                    <input id="device-serial" formControlName="numSerie" />
                  } @else {
                    <strong class="report-value">
                      {{ form.controls.dispositivo.controls.numSerie.value || '—' }}
                    </strong>
                  }
                </div>
                <div class="report-field report-field-wide">
                  <span class="report-label">Descripción</span>
                  @if (editingDevice()) {
                    <textarea id="device-description" formControlName="descripcion"></textarea>
                  } @else {
                    <strong class="report-value report-value-description">
                      {{ form.controls.dispositivo.controls.descripcion.value || '—' }}
                    </strong>
                  }
                </div>
              </div>

              <div class="form-actions">
                @if (!editingDevice()) {
                  <button
                    type="button"
                    (click)="editarDispositivo()"
                    [disabled]="deviceId() === null"
                  >
                    Editar dispositivo
                  </button>
                } @else {
                  <button type="button" (click)="cancelarDispositivo()" [disabled]="savingDevice()">
                    Cancelar
                  </button>
                  <button
                    type="button"
                    class="save-action"
                    (click)="guardarDispositivo()"
                    [disabled]="savingDevice()"
                  >
                    {{ savingDevice() ? 'Guardando...' : 'Guardar' }}
                  </button>
                }
              </div>
              @if (deviceId() === null) {
                <p class="records-state" role="status">
                  El backend debe devolver el ID numérico del dispositivo para poder editarlo.
                </p>
              }
            </section>

            <section class="order-detail-card" aria-labelledby="order-operations-title">
              <div class="operation-toolbar">
                <h2 id="order-operations-title">Operaciones ({{ operations().length }})</h2>
                <button
                  class="add-operation-button"
                  type="button"
                  (click)="mostrarFormularioOperacion()"
                  [disabled]="
                    addingOperation() ||
                    savingOperation() ||
                    deletingOperation() !== null ||
                    confirmingDeleteOperation() !== null ||
                    orderId() === null ||
                    loadingEmployees() ||
                    editingOperation() !== null
                  "
                >
                  Añadir operación
                </button>
              </div>
              @if (addingOperation()) {
                <div class="operation-form" formGroupName="operacion">
                  <h3>Nueva operación</h3>
                  <div class="form-field">
                    <label for="new-operation-description">Descripción</label>
                    <textarea
                      id="new-operation-description"
                      formControlName="descripcion"
                      placeholder="Describe el trabajo realizado..."
                    ></textarea>
                  </div>
                  <div class="form-field">
                    <label for="new-operation-state">Estado</label>
                    <select id="new-operation-state" formControlName="estado">
                      <option [value]="Estado.PENDIENTE">Pendiente</option>
                      <option [value]="Estado.EN_PROCESO">En proceso</option>
                      <option [value]="Estado.REPARADO">Reparado</option>
                      <option [value]="Estado.ENTREGADO">Entregado</option>
                      <option [value]="Estado.FINALIZADO">Finalizado</option>
                      <option [value]="Estado.CANCELADO">Cancelado</option>
                    </select>
                  </div>
                  <div class="form-field">
                    <label for="new-operation-employee">Empleado asignado</label>
                    <select id="new-operation-employee" formControlName="empleadoId">
                      <option [ngValue]="null" disabled>Selecciona un empleado</option>
                      @for (employee of selectableEmployees; track employee.id) {
                        <option [ngValue]="employee.id">
                          {{ employee.nombre }} {{ employee.apellidos }}
                        </option>
                      }
                    </select>
                  </div>
                  @if (employeesError()) {
                    <div class="notice-error" role="alert">{{ employeesError() }}</div>
                  } @else if (selectableEmployees.length === 0) {
                    <div class="notice-error" role="alert">
                      El listado no contiene empleados con un ID numérico disponible.
                    </div>
                  }
                  <div class="form-actions">
                    <button
                      type="button"
                      (click)="cancelarNuevaOperacion()"
                      [disabled]="savingOperation()"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      class="save-action"
                      (click)="guardarNuevaOperacion()"
                      [disabled]="
                        savingOperation() ||
                        loadingEmployees() ||
                        employeesError() !== '' ||
                        selectableEmployees.length === 0
                      "
                    >
                      {{ savingOperation() ? 'Guardando...' : 'Guardar operación' }}
                    </button>
                  </div>
                </div>
              }
              @for (operation of operations(); track operation.numeroOperacion) {
                <article class="order-operation">
                  <h3>
                    @if (operation.id; as operationId) {
                      <a [routerLink]="['/operaciones', operationId]">
                        Operación {{ operation.numeroOperacion }}
                      </a>
                    } @else {
                      Operación {{ operation.numeroOperacion }}
                    }
                  </h3>
                  @if (editingOperation() === operation.numeroOperacion) {
                    <div formGroupName="operacion">
                      <div class="form-field">
                        <label [for]="'operation-description-' + operation.numeroOperacion">
                          Descripción
                        </label>
                        <textarea
                          [id]="'operation-description-' + operation.numeroOperacion"
                          formControlName="descripcion"
                        ></textarea>
                      </div>
                      <div class="form-field">
                        <label [for]="'operation-state-' + operation.numeroOperacion">
                          Estado
                        </label>
                        <select
                          [id]="'operation-state-' + operation.numeroOperacion"
                          formControlName="estado"
                        >
                          <option [value]="Estado.PENDIENTE">Pendiente</option>
                          <option [value]="Estado.EN_PROCESO">En proceso</option>
                          <option [value]="Estado.REPARADO">Reparado</option>
                          <option [value]="Estado.ENTREGADO">Entregado</option>
                          <option [value]="Estado.FINALIZADO">Finalizado</option>
                          <option [value]="Estado.CANCELADO">Cancelado</option>
                        </select>
                      </div>
                      <div class="form-field">
                        <label [for]="'operation-employee-' + operation.numeroOperacion">
                          Empleado asignado
                        </label>
                        <select
                          [id]="'operation-employee-' + operation.numeroOperacion"
                          formControlName="empleadoId"
                        >
                          @for (employee of selectableEmployees; track employee.id) {
                            <option [ngValue]="employee.id">
                              {{ employee.nombre }} {{ employee.apellidos }}
                            </option>
                          }
                        </select>
                      </div>
                    </div>
                    <div class="form-actions">
                      <button type="button" (click)="cancelarOperacion()">Cancelar</button>
                      <button
                        type="button"
                        class="save-action"
                        (click)="guardarCambiosOperacion()"
                        [disabled]="savingOperation()"
                      >
                        {{ savingOperation() ? 'Guardando...' : 'Guardar cambios' }}
                      </button>
                    </div>
                  } @else {
                    <div class="report-grid">
                      <div class="report-field report-field-wide">
                        <span class="report-label">Descripción</span>
                        <strong class="report-value report-value-description">
                          {{ operation.descripcion }}
                        </strong>
                      </div>
                      <div class="report-field">
                        <span class="report-label">Estado</span>
                        <strong class="report-value">{{ operation.estado }}</strong>
                      </div>
                      <div class="report-field">
                        <span class="report-label">Empleado asignado</span>
                        <strong class="report-value">
                          {{ operation.nombreEmpleado }} · {{ operation.numeroEmpleado }}
                        </strong>
                      </div>
                      <div class="report-field">
                        <span class="report-label">Orden asociada</span>
                        <strong class="report-value">{{ operation.numeroOrden }}</strong>
                      </div>
                      <div class="report-field">
                        <span class="report-label">Fecha de creación</span>
                        <strong class="report-value">
                          {{
                            operation.dateCreation
                              ? (operation.dateCreation | date: 'dd/MM/yyyy HH:mm')
                              : '—'
                          }}
                        </strong>
                      </div>
                      <div class="report-field">
                        <span class="report-label">Última actualización</span>
                        <strong class="report-value">
                          {{
                            operation.dateUpdate
                              ? (operation.dateUpdate | date: 'dd/MM/yyyy HH:mm')
                              : '—'
                          }}
                        </strong>
                      </div>
                    </div>
                    <div class="form-actions">
                      <button
                        type="button"
                        (click)="editarOperacion(operation)"
                        [disabled]="
                          addingOperation() ||
                          editingOperation() !== null ||
                          deletingOperation() !== null ||
                          confirmingDeleteOperation() !== null
                        "
                      >
                        Editar operación
                      </button>
                      <button
                        class="records-delete-button"
                        type="button"
                        (click)="solicitarEliminarOperacion(operation)"
                        [disabled]="
                          addingOperation() ||
                          editingOperation() !== null ||
                          savingOperation() ||
                          deletingOperation() !== null ||
                          confirmingDeleteOperation() !== null
                        "
                      >
                        Eliminar operación
                      </button>
                    </div>
                    @if (confirmingDeleteOperation() === operation.numeroOperacion) {
                      <div
                        class="records-selection-notice"
                        role="group"
                        aria-label="Confirmar eliminación de operación"
                      >
                        <span>
                          ¿Eliminar la operación {{ operation.numeroOperacion }}? Esta acción no se
                          puede deshacer.
                        </span>
                        <button
                          type="button"
                          (click)="cancelarEliminacionOperacion()"
                          [disabled]="deletingOperation() !== null"
                        >
                          Cancelar
                        </button>
                        <button
                          class="records-delete-button"
                          type="button"
                          (click)="eliminarOperacion(operation)"
                          [disabled]="deletingOperation() !== null"
                        >
                          {{
                            deletingOperation() === operation.numeroOperacion
                              ? 'Eliminando...'
                              : 'Confirmar eliminación'
                          }}
                        </button>
                      </div>
                    }
                  }
                </article>
              } @empty {
                <p class="records-state">Esta orden todavía no tiene operaciones.</p>
              }
            </section>
          </div>
        }
      </main>
    </app-workspace-layout>
  `,
})
export class DetalleOrdenPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  private readonly getOrder = inject(GetOrdenTrabajoUseCase);
  private readonly updateOrder = inject(UpdateOrdenTrabajoUseCase);
  private readonly updateOrderState = inject(UpdateEstadoOrdenTrabajoUseCase);
  private readonly listEmployees = inject(ListEmpleadosUseCase);
  private readonly updateDevice = inject(UpdateDispositivoUseCase);
  private readonly registerOperation = inject(RegisterOperacionUseCase);
  private readonly deleteOperation = inject(DeleteOperacionUseCase);
  private readonly updateOperation = inject(UpdateOperacionUseCase);

  readonly loading = signal(false);
  readonly loaded = signal(false);
  readonly saving = signal(false);
  readonly savingState = signal(false);
  readonly savingDevice = signal(false);
  readonly savingOperation = signal(false);
  readonly deletingOperation = signal<string | null>(null);
  readonly confirmingDeleteOperation = signal<string | null>(null);
  readonly loadingEmployees = signal(false);
  readonly editing = signal(false);
  readonly editingDevice = signal(false);
  readonly editingOperation = signal<string | null>(null);
  readonly addingOperation = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly employeesError = signal('');
  readonly orderId = signal<number | null>(null);
  readonly deviceId = signal<number | null>(null);
  readonly Estado = Estado;
  readonly operations = signal<Operacion[]>([]);
  readonly employees = signal<Empleado[]>([]);
  readonly estadoControl = this.fb.nonNullable.control(Estado.PENDIENTE);

  private originalOrder?: OrdenTrabajo;

  readonly form = this.fb.nonNullable.group({
    numeroOrden: [''],
    descripcion: ['', Validators.required],
    fechaEntrega: ['', Validators.required],
    idEmpleado: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    dispositivo: this.fb.nonNullable.group({
      numeroDispositivo: [''],
      tipo: [''],
      estado: [Estado.PENDIENTE, Validators.required],
      marca: [''],
      modelo: [''],
      numSerie: [''],
      descripcion: [''],
    }),
    operacion: this.fb.nonNullable.group({
      descripcion: ['', Validators.required],
      estado: [Estado.PENDIENTE],
      empleadoId: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    }),
  });

  ngOnInit(): void {
    void this.loadEmployees();
    this.loadOrder();
  }

  get selectableEmployees(): Empleado[] {
    return this.employees().filter(
      (employee) =>
        employee.id !== undefined && Number.isSafeInteger(employee.id) && employee.id > 0,
    );
  }

  get clientName(): string {
    return this.originalOrder?.nombreCliente ?? '—';
  }

  get clientNumber(): string {
    return this.originalOrder?.numeroCliente ?? '—';
  }

  get orderCreationDate(): string | null {
    return this.originalOrder?.dateCreation ?? null;
  }

  get orderUpdateDate(): string | null {
    return this.originalOrder?.dateUpdate ?? null;
  }

  get assignedEmployeeName(): string {
    const employee = this.selectableEmployees.find(
      (item) => item.id === this.form.controls.idEmpleado.value,
    );
    return employee
      ? `${employee.nombre} ${employee.apellidos}`
      : (this.originalOrder?.nombreEmpleado ?? '—');
  }

  get deviceRegistrationDate(): string {
    return this.originalOrder?.dispositivo.fechaRegistro ?? '—';
  }

  async loadEmployees(): Promise<void> {
    this.loadingEmployees.set(true);
    this.employeesError.set('');

    try {
      this.employees.set(await firstValueFrom(this.listEmployees.execute()));
      if (this.originalOrder && this.form.controls.idEmpleado.value === null) {
        this.form.controls.idEmpleado.setValue(this.assignedEmployeeId(this.originalOrder));
      }
    } catch (error: unknown) {
      this.employeesError.set(
        error instanceof Error ? error.message : 'No se pudieron cargar los empleados.',
      );
    } finally {
      this.loadingEmployees.set(false);
    }
  }

  async loadOrder(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam === null ? Number.NaN : Number(idParam);

    if (!Number.isSafeInteger(id) || id <= 0) {
      this.error.set('No se ha indicado un ID válido para la orden de trabajo.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    try {
      const order = await firstValueFrom(this.getOrder.execute(id));

      this.originalOrder = order;
      this.orderId.set(order.id ?? null);
      this.deviceId.set(order.dispositivo.id ?? null);
      this.operations.set(order.operaciones);
      this.patchOrder(order);
      this.form.disable();
      this.loaded.set(true);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo cargar la orden.');
    } finally {
      this.loading.set(false);
    }
  }

  modificar(): void {
    if (!this.originalOrder?.id) {
      this.error.set('No se puede actualizar la orden porque el backend no devolvió su ID.');
      return;
    }

    this.editing.set(true);
    this.form.controls.descripcion.enable();
    this.form.controls.fechaEntrega.enable();
    this.form.controls.idEmpleado.enable();
  }

  cancelar(): void {
    if (this.originalOrder) {
      this.patchOrderFields(this.originalOrder);
    }

    this.form.controls.descripcion.disable();
    this.form.controls.fechaEntrega.disable();
    this.form.controls.idEmpleado.disable();

    this.editing.set(false);
    this.error.set('');
    this.success.set('');
  }

  async guardar(): Promise<void> {
    const originalOrder = this.originalOrder;
    if (!originalOrder || originalOrder.id === undefined) {
      this.error.set('No se puede actualizar la orden porque no se encontró su ID.');
      return;
    }

    const datosActualizados = this.form.getRawValue();
    if (
      this.form.invalid ||
      datosActualizados.idEmpleado === null ||
      !Number.isSafeInteger(datosActualizados.idEmpleado) ||
      datosActualizados.idEmpleado <= 0 ||
      !this.selectableEmployees.some((employee) => employee.id === datosActualizados.idEmpleado)
    ) {
      this.error.set('Revisa la descripción, la fecha de entrega y el empleado asignado.');
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    try {
      const responseOrder = await firstValueFrom(
        this.updateOrder.execute(originalOrder.id, {
          descripcion: datosActualizados.descripcion,
          fechaEntrega: datosActualizados.fechaEntrega,
          idEmpleado: datosActualizados.idEmpleado,
        }),
      );
      const currentOrder = this.originalOrder ?? originalOrder;
      const updatedOrder = {
        ...currentOrder,
        ...responseOrder,
        id: responseOrder.id ?? currentOrder.id,
        idEmpleado: responseOrder.idEmpleado ?? datosActualizados.idEmpleado,
        estado: currentOrder.estado,
        dispositivo: currentOrder.dispositivo,
        operaciones: currentOrder.operaciones,
      };
      this.originalOrder = updatedOrder;
      this.orderId.set(updatedOrder.id ?? null);
      this.operations.set(updatedOrder.operaciones);
      this.patchOrderFields(updatedOrder);
      this.form.controls.descripcion.disable();
      this.form.controls.fechaEntrega.disable();
      this.form.controls.idEmpleado.disable();
      this.editing.set(false);
      this.success.set('Orden actualizada correctamente.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo actualizar la orden.');
    } finally {
      this.saving.set(false);
    }
  }

  editarDispositivo(): void {
    const deviceId = this.originalOrder?.dispositivo.id;
    if (!deviceId || !Number.isSafeInteger(deviceId)) {
      this.error.set('No se puede editar el dispositivo sin su ID numérico.');
      return;
    }

    this.error.set('');
    this.editingDevice.set(true);
    const controls = this.form.controls.dispositivo.controls;
    controls.tipo.enable();
    controls.estado.enable();
    controls.marca.enable();
    controls.modelo.enable();
    controls.numSerie.enable();
    controls.descripcion.enable();
  }

  cancelarDispositivo(): void {
    const device = this.originalOrder?.dispositivo;
    if (device) {
      this.patchDevice(device);
    }
    this.form.controls.dispositivo.disable();
    this.editingDevice.set(false);
    this.error.set('');
  }

  async guardarDispositivo(): Promise<void> {
    const originalDevice = this.originalOrder?.dispositivo;
    const deviceId = originalDevice?.id;
    if (
      !originalDevice ||
      deviceId === undefined ||
      !Number.isSafeInteger(deviceId) ||
      deviceId <= 0
    ) {
      this.error.set('No se puede editar el dispositivo sin su ID numérico.');
      return;
    }

    const values = this.form.controls.dispositivo.getRawValue();
    this.savingDevice.set(true);
    this.error.set('');
    this.success.set('');

    try {
      await firstValueFrom(
        this.updateDevice.execute(deviceId, {
          tipo: values.tipo,
          marca: values.marca,
          modelo: values.modelo,
          numSerie: values.numSerie,
          descripcion: values.descripcion,
          estado: values.estado,
        }),
      );
      const currentOrder = this.originalOrder;
      if (!currentOrder) {
        throw new Error('No se encontró la orden de trabajo al actualizar el dispositivo.');
      }

      const updatedDevice: Dispositivo = { ...currentOrder.dispositivo, ...values };
      this.originalOrder = { ...currentOrder, dispositivo: updatedDevice };
      this.patchDevice(updatedDevice);
      this.form.controls.dispositivo.disable();
      this.editingDevice.set(false);
      this.success.set('Dispositivo actualizado correctamente.');
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el dispositivo.',
      );
    } finally {
      this.savingDevice.set(false);
    }
  }

  mostrarFormularioOperacion(): void {
    if (this.orderId() === null) {
      this.error.set('No se puede añadir una operación sin el ID numérico de la orden.');
      return;
    }

    this.error.set('');
    this.success.set('');
    this.addingOperation.set(true);
    this.editingOperation.set(null);
    this.form.controls.operacion.setValue({
      descripcion: '',
      estado: Estado.PENDIENTE,
      empleadoId: null,
    });
    this.form.controls.operacion.enable();
  }

  cancelarNuevaOperacion(): void {
    this.form.controls.operacion.reset({
      descripcion: '',
      estado: Estado.PENDIENTE,
      empleadoId: null,
    });
    this.form.controls.operacion.disable();
    this.addingOperation.set(false);
    this.error.set('');
  }

  async guardarNuevaOperacion(): Promise<void> {
    const orderId = this.orderId();
    if (orderId === null) {
      this.error.set('No se puede añadir una operación sin el ID numérico de la orden.');
      return;
    }

    const values = this.form.controls.operacion.getRawValue();
    if (
      this.form.controls.operacion.invalid ||
      values.empleadoId === null ||
      !Number.isSafeInteger(values.empleadoId) ||
      values.empleadoId <= 0 ||
      !this.selectableEmployees.some((employee) => employee.id === values.empleadoId)
    ) {
      this.error.set('Completa la descripción, el estado y el empleado asignado.');
      this.form.controls.operacion.markAllAsTouched();
      return;
    }

    this.savingOperation.set(true);
    this.error.set('');
    this.success.set('');

    try {
      await firstValueFrom(
        this.registerOperation.execute(orderId, {
          descripcion: values.descripcion,
          empleadoId: values.empleadoId,
          estado: values.estado,
        }),
      );
      await this.loadOrder();
      const stateSyncError = await this.syncOrderStateWithOperations();
      this.form.controls.operacion.reset({
        descripcion: '',
        estado: Estado.PENDIENTE,
        empleadoId: null,
      });
      this.form.controls.operacion.disable();
      this.addingOperation.set(false);
      this.success.set('Operación añadida correctamente.');
      this.error.set(stateSyncError ?? '');
    } catch (error: unknown) {
      this.error.set(this.operationHttpError(error));
    } finally {
      this.savingOperation.set(false);
    }
  }

  private operationHttpError(
    error: unknown,
    action: 'añadir' | 'actualizar' | 'eliminar' = 'añadir',
  ): string {
    if (!(error instanceof HttpErrorResponse)) {
      return error instanceof Error ? error.message : `No se pudo ${action} la operación.`;
    }

    const body = error.error;
    let backendMessage = '';

    if (typeof body === 'string' && body.trim()) {
      backendMessage = body.trim();
    } else if (body && typeof body === 'object') {
      const data = body as Record<string, unknown>;
      if (typeof data['message'] === 'string') {
        backendMessage = data['message'];
      } else if (typeof data['error'] === 'string') {
        backendMessage = data['error'];
      } else if (typeof data['Error'] === 'string') {
        backendMessage = data['Error'];
      }
    }

    if (backendMessage) {
      return `No se pudo ${action} la operación (${error.status}): ${backendMessage}`;
    }
    if (error.status === 0) {
      return `No se pudo ${action} la operación: no se pudo conectar con el backend.`;
    }
    return `No se pudo ${action} la operación (${error.status}): ${error.statusText || 'respuesta inválida del servidor'}.`;
  }

  solicitarEliminarOperacion(operation: Operacion): void {
    if (
      this.addingOperation() ||
      this.savingOperation() ||
      this.deletingOperation() !== null ||
      this.editingOperation() !== null
    ) {
      return;
    }

    const orderId = this.orderId();
    if (orderId === null || !Number.isSafeInteger(orderId) || orderId <= 0) {
      this.error.set('No se puede eliminar la operación sin un ID numérico válido de la orden.');
      return;
    }
    if (operation.id === undefined || !Number.isSafeInteger(operation.id) || operation.id <= 0) {
      this.error.set('No se puede eliminar la operación porque falta su ID numérico.');
      return;
    }

    this.error.set('');
    this.success.set('');
    this.confirmingDeleteOperation.set(operation.numeroOperacion);
  }

  cancelarEliminacionOperacion(): void {
    if (this.deletingOperation() !== null) return;
    this.confirmingDeleteOperation.set(null);
  }

  async eliminarOperacion(operation: Operacion): Promise<void> {
    if (
      this.confirmingDeleteOperation() !== operation.numeroOperacion ||
      this.deletingOperation() !== null
    ) {
      return;
    }

    const orderId = this.orderId();
    const operationId = operation.id;
    if (
      orderId === null ||
      !Number.isSafeInteger(orderId) ||
      orderId <= 0 ||
      operationId === undefined ||
      !Number.isSafeInteger(operationId) ||
      operationId <= 0
    ) {
      this.confirmingDeleteOperation.set(null);
      this.error.set('No se puede eliminar la operación: faltan IDs numéricos válidos.');
      return;
    }

    this.deletingOperation.set(operation.numeroOperacion);
    this.error.set('');
    this.success.set('');
    try {
      await firstValueFrom(this.deleteOperation.execute(orderId, operationId));
      const updatedOperations = this.operations().filter(
        (item) => item.numeroOperacion !== operation.numeroOperacion,
      );
      this.operations.set(updatedOperations);
      if (this.originalOrder) {
        this.originalOrder = { ...this.originalOrder, operaciones: updatedOperations };
      }
      this.confirmingDeleteOperation.set(null);
      this.success.set(`Operación ${operation.numeroOperacion} eliminada correctamente.`);
    } catch (error: unknown) {
      this.error.set(this.operationHttpError(error, 'eliminar'));
    } finally {
      this.deletingOperation.set(null);
    }
  }

  editarOperacion(operation: Operacion): void {
    this.error.set('');
    this.editingOperation.set(operation.numeroOperacion);
    this.form.controls.operacion.setValue({
      descripcion: operation.descripcion,
      estado: operation.estado,
      empleadoId: operation.empleadoId,
    });
    const controls = this.form.controls.operacion.controls;
    controls.descripcion.enable();
    controls.estado.enable();
    controls.empleadoId.enable();
  }

  cancelarOperacion(): void {
    const number = this.editingOperation();
    const operation = this.operations().find((item) => item.numeroOperacion === number);
    if (operation) {
      this.form.controls.operacion.setValue({
        descripcion: operation.descripcion,
        estado: operation.estado,
        empleadoId: operation.empleadoId,
      });
    }
    const controls = this.form.controls.operacion.controls;
    controls.descripcion.disable();
    controls.estado.disable();
    controls.empleadoId.disable();
    this.editingOperation.set(null);
  }

  async guardarCambiosOperacion(): Promise<void> {
    const operationNumber = this.editingOperation();
    const operation = this.operations().find((item) => item.numeroOperacion === operationNumber);
    if (
      !operation ||
      operation.id === undefined ||
      !Number.isSafeInteger(operation.id) ||
      operation.id <= 0
    ) {
      this.error.set('No se puede actualizar la operación porque no se encontró su ID.');
      return;
    }

    const values = this.form.controls.operacion.getRawValue();
    if (
      this.form.controls.operacion.invalid ||
      values.empleadoId === null ||
      !Number.isSafeInteger(values.empleadoId) ||
      values.empleadoId <= 0 ||
      !this.selectableEmployees.some((employee) => employee.id === values.empleadoId)
    ) {
      this.error.set('Completa la descripción, el estado y el empleado asignado.');
      this.form.controls.operacion.markAllAsTouched();
      return;
    }
    const employeeId = values.empleadoId;

    this.savingOperation.set(true);
    this.error.set('');
    this.success.set('');

    try {
      await firstValueFrom(
        this.updateOperation.execute(operation.id, {
          descripcion: values.descripcion,
          empleadoId: employeeId,
          estado: values.estado,
        }),
      );
      const employee = this.selectableEmployees.find((item) => item.id === employeeId);
      if (!employee) {
        throw new Error('No se encontró el empleado seleccionado.');
      }
      const updatedOperations = this.operations().map((item) =>
        item.id === operation.id
          ? {
              ...item,
              descripcion: values.descripcion,
              empleadoId: employeeId,
              estado: values.estado,
              numeroEmpleado: employee.numeroEmpleado,
              nombreEmpleado: `${employee.nombre} ${employee.apellidos}`,
            }
          : item,
      );
      this.operations.set(updatedOperations);
      if (this.originalOrder) {
        this.originalOrder = { ...this.originalOrder, operaciones: updatedOperations };
      }
      const stateSyncError = await this.syncOrderStateWithOperations();
      const controls = this.form.controls.operacion.controls;
      controls.descripcion.disable();
      controls.estado.disable();
      controls.empleadoId.disable();
      this.editingOperation.set(null);
      this.success.set('Operación actualizada correctamente.');
      this.error.set(stateSyncError ?? '');
    } catch (error: unknown) {
      this.error.set(this.operationHttpError(error, 'actualizar'));
    } finally {
      this.savingOperation.set(false);
    }
  }

  async guardarEstado(): Promise<void> {
    const originalOrder = this.originalOrder;
    if (!originalOrder || originalOrder.id === undefined || !this.estadoChanged()) {
      return;
    }

    this.savingState.set(true);
    this.error.set('');
    this.success.set('');

    try {
      const estado = this.estadoControl.value;
      await firstValueFrom(this.updateOrderState.execute(originalOrder.id, { estado }));
      this.originalOrder = { ...originalOrder, estado };
      this.success.set('Estado actualizado correctamente.');
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el estado de la orden.',
      );
    } finally {
      this.savingState.set(false);
    }
  }

  private async syncOrderStateWithOperations(): Promise<string | null> {
    const order = this.originalOrder;
    if (!order || order.id === undefined) {
      return 'No se pudo sincronizar el estado: falta el ID de la orden.';
    }

    const operations = this.operations();
    const nextState = operations.some((operation) => operation.estado === Estado.EN_PROCESO)
      ? Estado.EN_PROCESO
      : operations.length > 0 &&
          operations.every((operation) => operation.estado === Estado.FINALIZADO)
        ? Estado.FINALIZADO
        : null;

    if (nextState === null || nextState === order.estado) {
      return null;
    }

    this.savingState.set(true);
    try {
      await firstValueFrom(this.updateOrderState.execute(order.id, { estado: nextState }));
      this.originalOrder = { ...order, estado: nextState };
      this.estadoControl.setValue(nextState);
      return null;
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : 'Error del servidor.';
      return `La operación se guardó, pero no se pudo actualizar el estado de la orden: ${reason}`;
    } finally {
      this.savingState.set(false);
    }
  }

  estadoChanged(): boolean {
    return (
      this.originalOrder !== undefined && this.estadoControl.value !== this.originalOrder.estado
    );
  }

  private patchOrder(order: OrdenTrabajo, syncState = true): void {
    this.patchOrderFields(order);
    this.patchDevice(order.dispositivo);
    if (syncState) {
      this.estadoControl.setValue(order.estado);
    }
  }

  private patchOrderFields(order: OrdenTrabajo): void {
    this.form.patchValue({
      numeroOrden: order.numeroOrden,
      descripcion: order.descripcion,
      fechaEntrega: order.fechaEntrega,
      idEmpleado: this.assignedEmployeeId(order),
    });
  }

  private patchDevice(device: Dispositivo): void {
    this.form.controls.dispositivo.patchValue({
      numeroDispositivo: device.numeroDispositivo,
      tipo: device.tipo,
      estado: device.estado ?? Estado.PENDIENTE,
      marca: device.marca ?? '',
      modelo: device.modelo ?? '',
      numSerie: device.numSerie ?? '',
      descripcion: device.descripcion ?? '',
    });
  }

  private assignedEmployeeId(order: OrdenTrabajo): number | null {
    return (
      order.idEmpleado ??
      order.operaciones.find((operation) => operation.numeroEmpleado === order.numeroEmpleado)
        ?.empleadoId ??
      this.employees().find((employee) => employee.numeroEmpleado === order.numeroEmpleado)?.id ??
      null
    );
  }
}
