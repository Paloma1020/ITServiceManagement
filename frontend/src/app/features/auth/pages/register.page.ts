import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-shell register-shell">
      <a class="brand auth-brand" routerLink="/"
        ><span class="brand-mark">b</span><span>bitcare</span></a
      >
      <section class="auth-card register-card">
        <div class="auth-heading">
          <span class="eyebrow">Tu espacio empieza aquí</span>
          <h1>Crea tu cuenta</h1>
          <p>Completa tus datos para continuar.</p>
        </div>
        @if (error()) {
          <div class="notice notice-error" role="alert">{{ error() }}</div>
        }
        @if (success()) {
          <div class="notice notice-success" role="status">
            Tu solicitud se ha enviado correctamente.
          </div>
        }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-grid">
            <div class="field">
              <label for="nombre">Nombre</label
              ><input id="nombre" formControlName="nombre" autocomplete="given-name" />
              @if (invalid('nombre')) {
                <span class="field-error">Este campo es obligatorio.</span>
              }
            </div>
            <div class="field">
              <label for="apellidos">Apellidos</label
              ><input id="apellidos" formControlName="apellidos" autocomplete="family-name" />
              @if (invalid('apellidos')) {
                <span class="field-error">Este campo es obligatorio.</span>
              }
            </div>
            <div class="field">
              <label for="email">Correo electrónico</label
              ><input id="email" type="email" formControlName="email" autocomplete="email" />
              @if (invalid('email')) {
                <span class="field-error">Introduce un correo válido.</span>
              }
            </div>
            <div class="field">
              <label for="password">Contraseña</label
              ><input
                id="password"
                type="password"
                formControlName="password"
                autocomplete="new-password"
              />
              @if (invalid('password')) {
                <span class="field-error">Usa al menos 6 caracteres.</span>
              }
            </div>
            <div class="field field-full">
              <label for="direccion">Dirección</label
              ><input id="direccion" formControlName="direccion" autocomplete="street-address" />
              @if (invalid('direccion')) {
                <span class="field-error">Este campo es obligatorio.</span>
              }
            </div>
            <div class="field">
              <label for="fechaNacimiento">Fecha de nacimiento</label
              ><input
                id="fechaNacimiento"
                type="date"
                formControlName="fechaNacimiento"
                autocomplete="bday"
              />
              @if (invalid('fechaNacimiento')) {
                <span class="field-error">Este campo es obligatorio.</span>
              }
            </div>
            <div class="field">
              <label for="telefono">Teléfono</label
              ><input id="telefono" type="tel" formControlName="telefono" autocomplete="tel" />
              @if (invalid('telefono')) {
                <span class="field-error">Este campo es obligatorio.</span>
              }
            </div>
            <div class="field field-full">
              <label for="telefonoEmpresa"
                >Teléfono de empresa <span class="optional">(opcional)</span></label
              ><input id="telefonoEmpresa" type="tel" formControlName="telefonoEmpresa" />
            </div>
          </div>
          <button class="button button-primary submit-button" type="submit" [disabled]="loading()">
            {{ loading() ? 'Enviando…' : 'Crear cuenta' }}
          </button>
        </form>
        <p class="auth-switch">¿Ya tienes una cuenta? <a routerLink="/login">Inicia sesión</a></p>
      </section>
    </main>
  `,
})
export class RegisterPage {
  private readonly builder = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  readonly loading = signal(false);
  readonly success = signal(false);
  readonly error = signal('');
  readonly form = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    direccion: ['', Validators.required],
    fechaNacimiento: ['', Validators.required],
    telefono: ['', [Validators.required, Validators.pattern(/^[+0-9()\s.-]{6,}$/)]],
    telefonoEmpresa: ['', Validators.pattern(/^[+0-9()\s.-]{6,}$/)],
  });

  invalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.touched && control.invalid;
  }

  async submit(): Promise<void> {
    this.error.set('');
    this.success.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    try {
      await firstValueFrom(this.auth.register(this.form.getRawValue()));
      this.success.set(true);
      this.form.reset();
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo crear la cuenta. Inténtalo de nuevo.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
