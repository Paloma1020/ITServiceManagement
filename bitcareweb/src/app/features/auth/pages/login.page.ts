import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/services/auth.service';
import { RoleNavigationService } from '../../../core/auth/services/role-navigation.service';
import { SessionService } from '../../../core/auth/services/session.service';

function getNavigationError(router: Router): string {
  const state = router.getCurrentNavigation()?.extras.state;
  const message = state?.['authError'];
  return typeof message === 'string' ? message : '';
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-shell">
      <a class="brand auth-brand" routerLink="/"><span class="brand-mark">b</span><span>bitcare</span></a>
      <section class="auth-card">
        <div class="auth-heading">
          <span class="eyebrow">Qué bueno verte</span>
          <h1>Inicia sesión</h1>
          <p>Accede a tu espacio de cuidado.</p>
        </div>
        @if (error()) { <div class="notice notice-error" role="alert">{{ error() }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <label for="email">Correo electrónico</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <span class="field-error">Introduce un correo electrónico válido.</span>
          }
          <label for="password">Contraseña</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password" placeholder="Tu contraseña" />
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <span class="field-error">La contraseña es obligatoria.</span>
          }
          <button class="button button-primary submit-button" type="submit" [disabled]="loading()">
            {{ loading() ? 'Conectando…' : 'Iniciar sesión' }}
          </button>
        </form>
        <p class="auth-switch">¿Aún no tienes cuenta? <a routerLink="/register">Regístrate</a></p>
      </section>
      <p class="auth-footnote">Tus credenciales se envían directamente al servicio de autenticación.</p>
    </main>
  `,
})
export class LoginPage {
  private readonly builder = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly roleNavigation = inject(RoleNavigationService);
  readonly loading = signal(false);
  readonly error = signal(getNavigationError(this.router));
  readonly form = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  async submit(): Promise<void> {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    try {
      await this.auth.login(this.form.getRawValue());
      const role = this.session.role();
      if (!role) throw new Error('La respuesta de acceso no incluye un rol válido.');
      await this.roleNavigation.navigateForRole(role);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo iniciar sesión. Inténtalo de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }
}
