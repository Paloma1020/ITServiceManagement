import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GetCurrentUserUseCase } from '../../../application/use-cases/auth/get-current-user.use-case';
import { SessionService } from '../../../core/auth/services/session.service';
import { WorkspaceLayoutComponent } from '../workspace-layout/workspace-layout.component';

@Component({
  standalone: true,
  imports: [WorkspaceLayoutComponent],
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
                  <dd>{{ user.nombre }} {{ user.apellidos }}</dd>
                </div>
                <div>
                  <dt>Correo electrónico</dt>
                  <dd>{{ user.email }}</dd>
                </div>
                <div>
                  <dt>Teléfono</dt>
                  <dd>{{ user.telefono }}</dd>
                </div>
                @if (user.departamento) {
                  <div>
                    <dt>Departamento</dt>
                    <dd>{{ user.departamento }}</dd>
                  </div>
                }
                @if (user.especialidad) {
                  <div>
                    <dt>Especialidad</dt>
                    <dd>{{ user.especialidad }}</dd>
                  </div>
                }
              </dl>
              <div class="profile-actions" aria-label="Acciones del perfil">
                <button
                  class="button button-quiet profile-action-button"
                  type="button"
                  disabled
                  title="Disponible próximamente"
                >
                  Cambiar contraseña
                </button>
                <button
                  class="button button-primary profile-action-button"
                  type="button"
                  disabled
                  title="Disponible próximamente"
                >
                  Actualizar datos
                </button>
              </div>
            } @else if (!error()) {
              <p class="profile-unavailable">No hay datos de perfil disponibles en esta sesión.</p>
            }
          </section>
        </main>
    </app-workspace-layout>
  `,
})
export class ProfilePage implements OnInit {
  private readonly session = inject(SessionService);
  private readonly getCurrentUser = inject(GetCurrentUserUseCase);
  readonly profile = this.session.profile;
  readonly profileLoading = signal(false);
  readonly error = signal('');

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

}
