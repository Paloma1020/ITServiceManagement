import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { GetCurrentUserUseCase } from '../../../application/use-cases/auth/get-current-user.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { UserRole } from '../../../domain/enums/user-role';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/"
          ><span class="brand-mark">b</span><span>bitcare</span></a
        >
        <div class="workspace-label">ESPACIO DE TRABAJO</div>
        <nav class="dashboard-nav" aria-label="Navegación principal">
          <a
            class="nav-link"
            [routerLink]="dashboardRoute"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            <span>◫</span>
            Dashboard
          </a>
          <a class="nav-link nav-link-active" [routerLink]="profileRoute">
            <span>◎</span>
            Mi perfil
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
              ><span>{{ profile()?.email ?? roleLabel }}</span>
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
      </section>
    </div>
  `,
})
export class ProfilePage implements OnInit {
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly auth = inject(AuthService);
  private readonly getCurrentUser = inject(GetCurrentUserUseCase);
  readonly profile = this.session.profile;
  readonly profileLoading = signal(false);
  readonly logoutLoading = signal(false);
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

  get roleLabel(): string {
    switch (this.session.role()) {
      case UserRole.ADMIN:
        return 'Administrador';
      case UserRole.EMPLOYEE:
        return 'Empleado';
      case UserRole.CLIENT:
        return 'Cliente';
      default:
        return '';
    }
  }

  get dashboardRoute(): string[] {
    switch (this.session.role()) {
      case UserRole.ADMIN:
        return ['/admin/dashboard'];
      case UserRole.EMPLOYEE:
        return ['/employee/dashboard'];
      case UserRole.CLIENT:
        return ['/client/dashboard'];
      default:
        return ['/'];
    }
  }

  get profileRoute(): string[] {
    return [`/${this.sectionPath}/profile`];
  }

  private get sectionPath(): string {
    switch (this.session.role()) {
      case UserRole.ADMIN:
        return 'admin';
      case UserRole.EMPLOYEE:
        return 'employee';
      case UserRole.CLIENT:
        return 'client';
      default:
        return '';
    }
  }

  async logout(): Promise<void> {
    this.logoutLoading.set(true);
    this.error.set('');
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
