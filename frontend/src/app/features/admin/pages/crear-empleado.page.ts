import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CreateEmpleadoUseCase } from '../../../application/use-cases/empleados/create-empleado.use-case';
import { UserRole } from '../../../domain/enums/user-role';
import { RegistroEmpleado } from '../../../domain/models/registro-empleado.model';
import { WorkspaceLayoutComponent } from '../../../shared/components/workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, WorkspaceLayoutComponent],
  styles: [
    `
      .create-record-card {
        overflow: hidden;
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
        font-size: 1.2rem;
      }

      .card-heading p {
        margin: 0.4rem 0 0;
        color: var(--color-muted, #70807d);
      }

      .record-fields {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem 1.25rem;
        padding: 1.5rem 1.75rem;
      }

      .form-field {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 0.45rem;
      }

      .form-field label {
        color: var(--color-muted, #70807d);
        font-size: 0.88rem;
        font-weight: 600;
      }

      .form-field input {
        width: 100%;
        min-width: 0;
        min-height: 2.85rem;
        padding: 0.7rem 0.8rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.6rem;
        background: white;
        color: var(--color-ink, #193b38);
        font: inherit;
      }

      .field-error {
        color: var(--color-danger, #a83b3b);
        font-size: 0.82rem;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        padding: 1.25rem 1.75rem;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .create-back-link {
        display: inline-block;
        margin-bottom: 1rem;
      }

      .create-success a {
        display: inline-block;
        margin-left: 0.5rem;
      }

      @media (max-width: 700px) {
        .record-fields {
          grid-template-columns: 1fr;
          padding: 1.25rem;
        }

        .form-actions {
          flex-direction: column-reverse;
          padding: 1.25rem;
        }

        .form-actions a,
        .form-actions button {
          text-align: center;
        }
      }
    `,
  ],
  template: `
    <app-workspace-layout>
      <main class="dashboard-content">
        <a class="create-back-link" routerLink="/empleados/listaempleados">← Volver a empleados</a>
        <span class="eyebrow">GESTIÓN DEL EQUIPO</span>
        <div class="dashboard-title-row">
          <div>
            <h1>Añadir empleado</h1>
            <p>Completa los datos para registrar un empleado nuevo.</p>
          </div>
          <span class="welcome-icon" aria-hidden="true">♙</span>
        </div>

        @if (createdEmployee()) {
          <div class="notice notice-success create-success" role="status">
            Empleado {{ createdEmployee() }} añadido correctamente.
            <a routerLink="/empleados/listaempleados">Volver al listado de empleados</a>
          </div>
        } @else {
          @if (error()) {
            <div class="notice notice-error" role="alert">{{ error() }}</div>
          }

          <form class="create-record-card" [formGroup]="form" (ngSubmit)="createEmployee()">
            <header class="card-heading">
              <h2>Datos del empleado</h2>
              <p>El número de empleado se asignará automáticamente.</p>
            </header>
            <div class="record-fields">
              <div class="form-field">
                <label for="employee-name">Nombre</label>
                <input id="employee-name" formControlName="nombre" autocomplete="given-name" />
                @if (invalid('nombre')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="employee-surname">Apellidos</label>
                <input id="employee-surname" formControlName="apellidos" autocomplete="family-name" />
                @if (invalid('apellidos')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="employee-email">Correo electrónico</label>
                <input id="employee-email" type="email" formControlName="email" autocomplete="email" />
                @if (invalid('email')) {
                  <span class="field-error">Introduce un correo válido.</span>
                }
              </div>
              <div class="form-field">
                <label for="employee-password">Contraseña</label>
                <input
                  id="employee-password"
                  type="password"
                  formControlName="password"
                  autocomplete="new-password"
                />
                @if (invalid('password')) {
                  <span class="field-error">Usa al menos 8 caracteres.</span>
                }
              </div>
              <div class="form-field">
                <label for="employee-phone">Teléfono</label>
                <input id="employee-phone" type="tel" formControlName="telefono" autocomplete="tel" />
                @if (invalid('telefono')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="employee-specialty">Especialidad</label>
                <input id="employee-specialty" formControlName="especialidad" />
                @if (invalid('especialidad')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="employee-department">Departamento</label>
                <input id="employee-department" formControlName="departamento" />
                @if (invalid('departamento')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
            </div>
            <footer class="form-actions">
              <a class="button button-quiet" routerLink="/empleados/listaempleados">Cancelar</a>
              <button class="button button-primary" type="submit" [disabled]="saving()">
                {{ saving() ? 'Guardando…' : 'Guardar empleado' }}
              </button>
            </footer>
          </form>
        }
      </main>
    </app-workspace-layout>
  `,
})
export class CrearEmpleadoPage {
  private readonly builder = inject(FormBuilder).nonNullable;
  private readonly createEmpleado = inject(CreateEmpleadoUseCase);

  readonly saving = signal(false);
  readonly error = signal('');
  readonly createdEmployee = signal('');
  readonly form = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    telefono: ['', Validators.required],
    especialidad: ['', Validators.required],
    departamento: ['', Validators.required],
  });

  invalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.touched && control.invalid;
  }

  async createEmployee(): Promise<void> {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const data: RegistroEmpleado = {
        ...this.form.getRawValue(),
        roles: UserRole.EMPLOYEE,
      };
      const employee = await firstValueFrom(this.createEmpleado.execute(data));
      this.createdEmployee.set(employee.numeroEmpleado);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo crear el empleado.');
    } finally {
      this.saving.set(false);
    }
  }
}
