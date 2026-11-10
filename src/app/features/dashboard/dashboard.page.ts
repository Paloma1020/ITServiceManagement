import { Component, inject, Input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { SessionService } from '../../core/auth/session.service';
import { UserRole } from '../../domain/user-role';

type DashboardSection = 'admin' | 'employee' | 'client';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/"><span class="brand-mark">b</span><span>bitcare</span></a>
        <div class="workspace-label">ESPACIO DE TRABAJO</div>
        <nav class="dashboard-nav" aria-label="Navegación principal">
          <a class="nav-link nav-link-active" [routerLink]="['/', section, 'dashboard']"><span>◫</span> Dashboard</a>
          @for (item of futureItems; track item) {
            <button class="nav-link nav-link-disabled" type="button" disabled><span aria-hidden="true">◇</span>{{ item }}</button>
          }
        </nav>
        <div class="sidebar-bottom"><span class="sidebar-note">Tu cuidado, conectado.</span></div>
      </aside>
      <section class="dashboard-main">
        <header class="dashboard-header">
          <div class="search-placeholder"><span aria-hidden="true">⌕</span> Buscar en tu espacio</div>
          <div class="user-menu">
            <div class="user-meta"><strong>{{ profile()?.nombre ?? 'Sesión activa' }} {{ profile()?.apellidos ?? '' }}</strong><span>{{ profile()?.email ?? roleLabel }}</span></div>
            <div class="user-avatar" aria-hidden="true">{{ profile()?.nombre?.slice(0, 1) ?? roleLabel.slice(0, 1) }}</div>
            <button class="logout-button" type="button" (click)="logout()" [disabled]="loading()">Cerrar sesión</button>
          </div>
        </header>
        <main class="dashboard-content">
          <span class="eyebrow">TU ESPACIO BITCARE</span>
          <div class="dashboard-title-row"><div><h1>{{ title }}</h1><p>Bienvenido/a, {{ profile()?.nombre ?? roleLabel }}. Nos alegra tenerte aquí.</p></div><span class="welcome-icon" aria-hidden="true">✳</span></div>
          @if (error()) { <div class="notice notice-error" role="alert">{{ error() }}</div> }
          <section class="welcome-card">
            <div class="welcome-card-copy"><span class="welcome-card-icon">✦</span><h2>Todo empieza con una buena conexión.</h2><p>Este espacio está preparado para ayudarte a tener la información importante siempre a mano.</p></div>
            <div class="welcome-decoration" aria-hidden="true"><span>+</span><span>✦</span><span>•</span></div>
          </section>
          <div class="dashboard-section-heading"><div><h2>Tu espacio de trabajo</h2><p>Las herramientas que necesitas, en un solo lugar.</p></div><span class="section-caption">PRÓXIMAMENTE</span></div>
          <div class="feature-grid">
            @for (item of futureItems; track item; let index = $index) {
              <article class="feature-card"><span class="feature-icon">{{ icons[index] }}</span><div><h3>{{ item }}</h3><p>Estamos preparando este espacio para ti.</p></div><span class="feature-arrow">↗</span></article>
            }
          </div>
        </main>
      </section>
    </div>
  `,
})
export class DashboardPage {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  readonly profile = this.session.profile;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) section!: DashboardSection;
  readonly icons = ['◎', '⌘', '↗'];
  readonly loading = signal(false);
  readonly error = signal('');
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

  get futureItems(): string[] {
    return this.section === 'admin'
      ? ['Usuarios', 'Configuración', 'Informes']
      : this.section === 'employee'
        ? ['Tareas', 'Mi perfil']
        : ['Mi perfil', 'Pedidos'];
  }

  async logout(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/login');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'No se pudo cerrar la sesión.';
      await this.router.navigateByUrl('/login', { state: { authError: message } });
    } finally {
      this.loading.set(false);
    }
  }
}
