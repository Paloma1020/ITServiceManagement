import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CreateClienteUseCase } from '../../../application/use-cases/clientes/create-cliente.use-case';
import { RegistroCliente } from '../../../domain/models/registro-cliente.model';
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

      .form-field-wide {
        grid-column: 1 / -1;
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

        .form-field-wide {
          grid-column: auto;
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
        <a class="create-back-link" routerLink="/clientes/listaclientes">← Volver a clientes</a>
        <span class="eyebrow">GESTIÓN DE CLIENTES</span>
        <div class="dashboard-title-row">
          <div>
            <h1>Añadir cliente</h1>
            <p>Completa los datos para registrar un cliente nuevo.</p>
          </div>
          <span class="welcome-icon" aria-hidden="true">◎</span>
        </div>

        @if (createdClient()) {
          <div class="notice notice-success create-success" role="status">
            Cliente {{ createdClient() }} añadido correctamente.
            <a routerLink="/clientes/listaclientes">Volver al listado de clientes</a>
          </div>
        } @else {
          @if (error()) {
            <div class="notice notice-error" role="alert">{{ error() }}</div>
          }

          <form class="create-record-card" [formGroup]="form" (ngSubmit)="createClient()">
            <header class="card-heading">
              <h2>Datos del cliente</h2>
              <p>El número de cliente se asignará automáticamente.</p>
            </header>
            <div class="record-fields">
              <div class="form-field">
                <label for="client-name">Nombre</label>
                <input id="client-name" formControlName="nombre" autocomplete="given-name" />
                @if (invalid('nombre')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-surname">Apellidos</label>
                <input id="client-surname" formControlName="apellidos" autocomplete="family-name" />
                @if (invalid('apellidos')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-email">Correo electrónico</label>
                <input
                  id="client-email"
                  type="email"
                  formControlName="email"
                  autocomplete="email"
                />
                @if (invalid('email')) {
                  <span class="field-error">Introduce un correo válido.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-password">Contraseña</label>
                <input
                  id="client-password"
                  type="password"
                  formControlName="password"
                  autocomplete="new-password"
                />
                @if (invalid('password')) {
                  <span class="field-error">Usa al menos 6 caracteres.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-birth-date">Fecha de nacimiento</label>
                <input id="client-birth-date" type="date" formControlName="fechaNacimiento" />
                @if (invalid('fechaNacimiento')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-phone">Teléfono</label>
                <input id="client-phone" type="tel" formControlName="telefono" autocomplete="tel" />
                @if (invalid('telefono')) {
                  <span class="field-error">Este campo es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-company-phone"
                  >Teléfono de empresa <span>(opcional)</span></label
                >
                <input id="client-company-phone" type="tel" formControlName="telefonoEmpresa" />
              </div>
              <div class="form-field form-field-wide">
                <label for="client-street">Calle</label>
                <input
                  id="client-street"
                  formControlName="calle"
                  autocomplete="address-line1"
                  placeholder="Ej. Calle Pepito, 24"
                />
                @if (invalid('calle')) {
                  <span class="field-error">La calle es obligatoria.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-number">Número</label>
                <input id="client-number" formControlName="numero" placeholder="Ej. 24" />
                @if (invalid('numero')) {
                  <span class="field-error">El número es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="client-postal-code">Código Postal</label>
                <input
                  id="client-postal-code"
                  formControlName="codigoPostal"
                  autocomplete="postal-code"
                  placeholder="Ej. 20345"
                />
                @if (invalid('codigoPostal')) {
                  <span class="field-error">El código postal es obligatorio.</span>
                }
              </div>

              <div class="form-field">
                <label for="client-city">Ciudad</label>
                <input
                  id="client-city"
                  formControlName="ciudad"
                  autocomplete="address-level2"
                  placeholder="Ej. Madrid"
                />
                @if (invalid('ciudad')) {
                  <span class="field-error">La ciudad es obligatoria.</span>
                }
              </div>

              <div class="form-field">
                <label for="client-province">Provincia</label>
                <input
                  id="client-province"
                  formControlName="provincia"
                  autocomplete="address-level1"
                  placeholder="Ej. Madrid"
                />
                @if (invalid('provincia')) {
                  <span class="field-error">La provincia es obligatoria.</span>
                }
              </div>

              <div class="form-field">
                <label for="client-country">País</label>
                <input
                  id="client-country"
                  formControlName="pais"
                  autocomplete="country-name"
                  placeholder="Ej. España"
                />
                @if (invalid('pais')) {
                  <span class="field-error">El país es obligatorio.</span>
                }
              </div>
            </div>
            <footer class="form-actions">
              <a class="button button-quiet" routerLink="/clientes/listaclientes">Cancelar</a>
              <button class="button button-primary" type="submit" [disabled]="saving()">
                {{ saving() ? 'Guardando…' : 'Guardar cliente' }}
              </button>
            </footer>
          </form>
        }
      </main>
    </app-workspace-layout>
  `,
})
export class CrearClientePage {
  private readonly builder = inject(FormBuilder).nonNullable;
  private readonly createCliente = inject(CreateClienteUseCase);

  readonly saving = signal(false);
  readonly error = signal('');
  readonly createdClient = signal('');
  readonly form = this.builder.group({
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    fechaNacimiento: ['', Validators.required],
    telefono: ['', Validators.required],
    telefonoEmpresa: [''],
    calle: ['', Validators.required],
    numero: ['', Validators.required],
    codigoPostal: ['', Validators.required],
    ciudad: ['', Validators.required],
    provincia: ['', Validators.required],
    pais: ['', Validators.required],
  });

  invalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.touched && control.invalid;
  }

  async createClient(): Promise<void> {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const { calle, numero, codigoPostal, ciudad, provincia, pais, ...datosCliente } =
        this.form.getRawValue();

      // Construir la dirección completa
      const direccion = `${calle}, ${codigoPostal}, ${ciudad}(${provincia}), ${pais}`;
      const data: RegistroCliente = {
        ...datosCliente,
        direccion,
        rol: 'CLIENTE',
      };

      const client = await firstValueFrom(this.createCliente.execute(data));
      this.createdClient.set(client.numeroCliente);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo crear el cliente.');
    } finally {
      this.saving.set(false);
    }
  }
}
