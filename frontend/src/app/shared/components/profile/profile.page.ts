import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ChangePasswordUseCase } from '../../../application/use-cases/auth/change-password.use-case';
import { GetCurrentUserUseCase } from '../../../application/use-cases/auth/get-current-user.use-case';
import { UpdateProfileUseCase } from '../../../application/use-cases/auth/update-profile.use-case';
import { SessionService } from '../../../core/auth/services/session.service';
import { UserProfile } from '../../../domain/entities/user-profile';
import { ActualizarPerfil } from '../../../domain/models/actualizar-perfil.model';
import { CambiarPassword } from '../../../domain/models/cambiar-password.model';
import { WorkspaceLayoutComponent } from '../workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, WorkspaceLayoutComponent],
  template: `
    <app-workspace-layout>
        <main class="profile-page">
          <section class="profile-card">
            <span class="eyebrow">TU ESPACIO BITCARE</span>
            <h1>Mi perfil</h1>
            @if (error()) {
              <div class="notice notice-error" role="alert">
                {{ error() }}
                <button class="profile-retry" type="button" (click)="loadProfile()">
                  Reintentar
                </button>
              </div>
            }
            @if (profileLoading()) {
              <p class="profile-unavailable" role="status">Cargando perfil…</p>
            } @else if (profile(); as user) {
              <dl class="profile-details">
                <div>
                  <dt>Nombre</dt>
                  <dd>
                    @if (editingProfile()) {
                      <div class="profile-name-fields">
                        <input
                          class="profile-edit-field"
                          aria-label="Nombre"
                          autocomplete="given-name"
                          [formControl]="profileForm.controls.nombre"
                        />
                        <input
                          class="profile-edit-field"
                          aria-label="Apellidos"
                          autocomplete="family-name"
                          [formControl]="profileForm.controls.apellidos"
                        />
                      </div>
                    } @else {
                      {{ user.nombre }} {{ user.apellidos }}
                    }
                  </dd>
                </div>
                <div>
                  <dt>Correo electrónico</dt>
                  <dd>
                    @if (editingProfile()) {
                      <input
                        class="profile-edit-field"
                        type="email"
                        aria-label="Correo electrónico"
                        autocomplete="email"
                        [formControl]="profileForm.controls.email"
                      />
                    } @else {
                      {{ user.email }}
                    }
                  </dd>
                </div>
                <div>
                  <dt>Teléfono</dt>
                  <dd>
                    @if (editingProfile()) {
                      <input
                        class="profile-edit-field"
                        type="tel"
                        aria-label="Teléfono"
                        autocomplete="tel"
                        [formControl]="profileForm.controls.telefono"
                      />
                    } @else {
                      {{ user.telefono }}
                    }
                  </dd>
                </div>
                @if (user.departamento || editingProfile()) {
                  <div>
                    <dt>Departamento</dt>
                    <dd>
                      @if (editingProfile()) {
                        <input
                          class="profile-edit-field"
                          aria-label="Departamento"
                          [formControl]="profileForm.controls.departamento"
                        />
                      } @else {
                        {{ user.departamento }}
                      }
                    </dd>
                  </div>
                }
                @if (user.especialidad || editingProfile()) {
                  <div>
                    <dt>Especialidad</dt>
                    <dd>
                      @if (editingProfile()) {
                        <input
                          class="profile-edit-field"
                          aria-label="Especialidad"
                          [formControl]="profileForm.controls.especialidad"
                        />
                      } @else {
                        {{ user.especialidad }}
                      }
                    </dd>
                  </div>
                }
              </dl>
              <div class="profile-actions" aria-label="Acciones del perfil">
                <button
                  class="button button-quiet profile-action-button"
                  type="button"
                  (click)="togglePasswordForm()"
                  [disabled]="savingPassword()"
                >
                  {{ changingPassword() ? 'Cancelar cambio' : 'Cambiar contraseña' }}
                </button>
                @if (!editingProfile()) {
                  <button
                    class="button button-primary profile-action-button"
                    type="button"
                    (click)="editProfile(user)"
                    [disabled]="savingProfile()"
                  >
                    Editar perfil
                  </button>
                } @else {
                  <button
                    class="button button-quiet profile-action-button"
                    type="button"
                    (click)="cancelProfileEdit(user)"
                    [disabled]="savingProfile()"
                  >
                    Cancelar
                  </button>
                  <button
                    class="button button-primary profile-action-button"
                    type="button"
                    (click)="saveProfile(user)"
                    [disabled]="savingProfile()"
                  >
                    {{ savingProfile() ? 'Guardando...' : 'Guardar' }}
                  </button>
                }
              </div>
              @if (profileError()) {
                <p class="notice notice-error" role="alert">{{ profileError() }}</p>
              }
              @if (profileSuccess()) {
                <p class="notice notice-success" role="status">{{ profileSuccess() }}</p>
              }
              @if (passwordError()) {
                <p class="notice notice-error" role="alert">{{ passwordError() }}</p>
              }
              @if (passwordSuccess()) {
                <p class="notice notice-success" role="status">{{ passwordSuccess() }}</p>
              }
              @if (changingPassword()) {
                <form class="profile-password-form" [formGroup]="passwordForm" (ngSubmit)="savePassword()">
                  <h2>Cambiar contraseña</h2>
                  <label class="profile-form-field">
                    <span>Contraseña actual</span>
                    <input
                      type="password"
                      autocomplete="current-password"
                      formControlName="currentPassword"
                    />
                    @if (passwordFieldInvalid('currentPassword')) {
                      <span class="profile-field-error">Es obligatoria y debe tener al menos 6 caracteres.</span>
                    }
                  </label>
                  <label class="profile-form-field">
                    <span>Nueva contraseña</span>
                    <input
                      type="password"
                      autocomplete="new-password"
                      formControlName="newPassword"
                    />
                    @if (passwordFieldInvalid('newPassword')) {
                      <span class="profile-field-error">Es obligatoria y debe tener al menos 6 caracteres.</span>
                    }
                  </label>
                  <label class="profile-form-field">
                    <span>Repetir nueva contraseña</span>
                    <input
                      type="password"
                      autocomplete="new-password"
                      formControlName="repeatPassword"
                    />
                    @if (passwordFieldInvalid('repeatPassword')) {
                      <span class="profile-field-error">Debes repetir la nueva contraseña (mínimo 6 caracteres).</span>
                    }
                  </label>
                  <div class="profile-form-actions">
                    <button
                      class="button button-quiet"
                      type="button"
                      (click)="cancelPasswordChange()"
                      [disabled]="savingPassword()"
                    >
                      Cancelar
                    </button>
                    <button class="button button-primary" type="submit" [disabled]="savingPassword()">
                      {{ savingPassword() ? 'Guardando...' : 'Guardar contraseña' }}
                    </button>
                  </div>
                </form>
              }
            } @else if (!error()) {
              <p class="profile-unavailable">No hay datos de perfil disponibles en esta sesión.</p>
            }
          </section>
        </main>
    </app-workspace-layout>
  `,
  styles: [
    `
      .profile-edit-field,
      .profile-form-field input {
        width: 100%;
        min-height: 2.75rem;
        padding: 0.65rem 0.75rem;
        border: 1px solid var(--color-border);
        border-radius: 0.55rem;
        background: #fff;
        color: var(--color-ink, #193b38);
        font: inherit;
      }

      .profile-name-fields {
        display: grid;
        gap: 0.65rem;
      }

      .profile-password-form {
        display: grid;
        gap: 1rem;
        margin-top: 1.5rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border);
        border-radius: 0.75rem;
        background: #fbfcfb;
      }

      .profile-password-form h2 {
        margin: 0;
        font-size: 1.15rem;
      }

      .profile-form-field {
        display: grid;
        gap: 0.4rem;
        color: var(--color-muted);
        font-size: 0.9rem;
        font-weight: 600;
      }

      .profile-field-error {
        color: var(--color-danger, #a32626);
        font-size: 0.82rem;
        font-weight: 400;
      }

      .profile-form-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 0.75rem;
      }
    `,
  ],
})
export class ProfilePage implements OnInit {
  private readonly session = inject(SessionService);
  private readonly getCurrentUser = inject(GetCurrentUserUseCase);
  private readonly changePassword = inject(ChangePasswordUseCase);
  private readonly updateProfile = inject(UpdateProfileUseCase);
  private readonly builder = inject(FormBuilder).nonNullable;
  readonly profile = this.session.profile;
  readonly profileLoading = signal(false);
  readonly error = signal('');
  readonly editingProfile = signal(false);
  readonly savingProfile = signal(false);
  readonly profileError = signal('');
  readonly profileSuccess = signal('');
  readonly changingPassword = signal(false);
  readonly savingPassword = signal(false);
  readonly passwordError = signal('');
  readonly passwordSuccess = signal('');
  readonly profileForm = this.builder.group({
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', Validators.required],
    departamento: [''],
    especialidad: [''],
  });
  readonly passwordForm = this.builder.group({
    currentPassword: ['', [Validators.required, Validators.minLength(6)]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    repeatPassword: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  async loadProfile(): Promise<void> {
    this.profileLoading.set(true);
    this.error.set('');
    try {
      const profile = await firstValueFrom(this.getCurrentUser.execute());
      this.session.setProfile(profile);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo cargar el perfil.');
    } finally {
      this.profileLoading.set(false);
    }
  }

  editProfile(user: UserProfile): void {
    this.profileForm.reset({
      nombre: user.nombre,
      apellidos: user.apellidos,
      email: user.email,
      telefono: user.telefono,
      departamento: user.departamento ?? '',
      especialidad: user.especialidad ?? '',
    });
    this.profileError.set('');
    this.profileSuccess.set('');
    this.editingProfile.set(true);
  }

  cancelProfileEdit(user: UserProfile): void {
    if (this.savingProfile()) return;
    this.profileForm.reset({
      nombre: user.nombre,
      apellidos: user.apellidos,
      email: user.email,
      telefono: user.telefono,
      departamento: user.departamento ?? '',
      especialidad: user.especialidad ?? '',
    });
    this.editingProfile.set(false);
    this.profileError.set('');
    this.profileSuccess.set('');
  }

  async saveProfile(user: UserProfile): Promise<void> {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.profileError.set('Revisa el nombre, los apellidos, el correo y el teléfono.');
      return;
    }

    const values = this.profileForm.getRawValue();
    const data: ActualizarPerfil = {
      email: values.email.trim(),
      nombre: values.nombre.trim(),
      apellidos: values.apellidos.trim(),
      telefono: values.telefono.trim(),
      departamento: values.departamento.trim(),
      especialidad: values.especialidad.trim(),
    };
    if (!data.nombre || !data.apellidos || !data.email || !data.telefono) {
      this.profileForm.markAllAsTouched();
      this.profileError.set('El nombre, los apellidos, el correo y el teléfono son obligatorios.');
      return;
    }

    this.savingProfile.set(true);
    this.profileError.set('');
    this.profileSuccess.set('');
    try {
      await firstValueFrom(this.updateProfile.execute(data));
      const current = this.session.profile() ?? user;
      this.session.setProfile({
        ...current,
        ...data,
        departamento: data.departamento || undefined,
        especialidad: data.especialidad || undefined,
      });
      this.editingProfile.set(false);
      this.profileSuccess.set('Perfil actualizado correctamente.');
    } catch (error: unknown) {
      this.profileError.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el perfil.',
      );
    } finally {
      this.savingProfile.set(false);
    }
  }

  togglePasswordForm(): void {
    if (this.savingPassword()) return;
    if (this.changingPassword()) {
      this.cancelPasswordChange();
      return;
    }
    this.passwordForm.reset();
    this.passwordError.set('');
    this.passwordSuccess.set('');
    this.changingPassword.set(true);
  }

  cancelPasswordChange(): void {
    if (this.savingPassword()) return;
    this.passwordForm.reset();
    this.changingPassword.set(false);
    this.passwordError.set('');
    this.passwordSuccess.set('');
  }

  passwordFieldInvalid(field: keyof typeof this.passwordForm.controls): boolean {
    const control = this.passwordForm.controls[field];
    return control.touched && control.invalid;
  }

  async savePassword(): Promise<void> {
    const values = this.passwordForm.getRawValue();
    if (
      this.passwordForm.invalid ||
      !values.currentPassword.trim() ||
      !values.newPassword.trim() ||
      !values.repeatPassword.trim() ||
      values.currentPassword.length < 6 ||
      values.newPassword.length < 6 ||
      values.repeatPassword.length < 6
    ) {
      this.passwordForm.markAllAsTouched();
      this.passwordError.set('Las tres contraseñas son obligatorias y deben tener al menos 6 caracteres.');
      return;
    }
    if (values.newPassword !== values.repeatPassword) {
      this.passwordError.set('La nueva contraseña y su repetición no coinciden.');
      return;
    }

    const data: CambiarPassword = values;
    this.savingPassword.set(true);
    this.passwordError.set('');
    this.passwordSuccess.set('');
    try {
      await firstValueFrom(this.changePassword.execute(data));
      this.passwordForm.reset();
      this.changingPassword.set(false);
      this.passwordSuccess.set('Contraseña cambiada correctamente.');
    } catch (error: unknown) {
      this.passwordError.set(
        error instanceof Error ? error.message : 'No se pudo cambiar la contraseña.',
      );
    } finally {
      this.savingPassword.set(false);
    }
  }
}
