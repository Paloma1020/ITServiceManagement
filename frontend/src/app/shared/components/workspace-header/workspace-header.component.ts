import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { GetCurrentUserUseCase } from '../../../application/use-cases/auth/get-current-user.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { UserRole } from '../../../domain/enums/user-role';
import { ClientNotificationsComponent } from '../../../features/client/components/client-notifications.component';

interface HeaderSearchItem {
  label: string;
  icon: string;
  route: string[];
}

@Component({
  selector: 'app-workspace-header',
  standalone: true,
  imports: [RouterLink, ClientNotificationsComponent],
  template: `
    <header class="dashboard-header">
      <div class="dashboard-header-content">
        <div class="dashboard-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar en tu espacio"
            [value]="searchQuery()"
            (input)="updateSearch($event)"
            autocomplete="off"
            aria-label="Buscar en tu espacio"
          />
          @if (searchQuery().trim()) {
            <div class="search-results" role="list">
              @for (item of searchResults; track item.label) {
                <a
                  class="search-result"
                  [routerLink]="item.route"
                  role="listitem"
                  (click)="searchQuery.set('')"
                >
                  <span aria-hidden="true">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                </a>
              } @empty {
                <span class="search-empty">No se encontraron resultados.</span>
              }
            </div>
          }
        </div>

        <div class="user-menu">
          @if (isClient) {
            <app-client-notifications />
          }
          <div class="user-menu-dropdown" (keydown.escape)="userMenuOpen.set(false)">
            <button
              class="user-identity"
              type="button"
              [attr.aria-expanded]="userMenuOpen()"
              aria-controls="user-profile-menu"
              (click)="toggleUserMenu()"
            >
              <span class="user-meta">
                <strong>{{ displayName }}</strong>
                <span>{{ roleLabel }}</span>
              </span>
              <span class="user-avatar" aria-hidden="true">{{ initial }}</span>
            </button>
            @if (userMenuOpen()) {
              <div class="user-profile-menu" id="user-profile-menu">
                <a [routerLink]="profileRoute" (click)="userMenuOpen.set(false)">Mi perfil</a>
              </div>
            }
          </div>
          <button class="logout-button" type="button" (click)="logout()" [disabled]="loading()">
            Cerrar sesión
          </button>
        </div>
      </div>
      <ng-content select="[workspace-heading]" />
    </header>
  `,
})
export class WorkspaceHeaderComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly getCurrentUser = inject(GetCurrentUserUseCase);

  readonly profile = this.session.profile;
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly userMenuOpen = signal(false);

  ngOnInit(): void {
    void this.loadProfile();
  }

  get displayName(): string {
    const profile = this.profile();
    const name = [profile?.nombre, profile?.apellidos].filter(Boolean).join(' ').trim();
    return name || 'Usuario';
  }

  get initial(): string {
    return this.displayName.charAt(0).toUpperCase() || 'U';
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
        return 'Usuario';
    }
  }

  get isClient(): boolean {
    return this.session.role() === UserRole.CLIENT;
  }

  get profileRoute(): string[] {
    switch (this.session.role()) {
      case UserRole.ADMIN:
        return ['/admin/profile'];
      case UserRole.EMPLOYEE:
        return ['/employee/profile'];
      case UserRole.CLIENT:
        return ['/client/profile'];
      default:
        return ['/'];
    }
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((open) => !open);
  }

  get searchResults(): HeaderSearchItem[] {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return [];

    return this.searchItems.filter((item) =>
      item.label.toLocaleLowerCase().includes(query),
    );
  }

  private get searchItems(): HeaderSearchItem[] {
    const role = this.session.role();
    if (role === UserRole.CLIENT) {
      return [
        { label: 'Dashboard', icon: '◫', route: ['/client/dashboard'] },
        { label: 'Mis dispositivos', icon: '▣', route: ['/client/dashboard'] },
        { label: 'Mi perfil', icon: '◎', route: ['/client/profile'] },
      ];
    }

    if (role === UserRole.EMPLOYEE) {
      return [
        { label: 'Dashboard', icon: '◫', route: ['/employee/dashboard'] },
        { label: 'Órdenes de trabajo', icon: '▤', route: ['/ordenes-trabajo'] },
        { label: 'Operaciones', icon: '⚙', route: ['/operaciones'] },
        { label: 'Clientes', icon: '◎', route: ['/clientes/listaclientes'] },
        { label: 'Mi perfil', icon: '◎', route: ['/employee/profile'] },
      ];
    }

    return [
      { label: 'Dashboard', icon: '◫', route: ['/admin/dashboard'] },
      { label: 'Órdenes de trabajo', icon: '▤', route: ['/ordenes-trabajo'] },
      { label: 'Operaciones', icon: '⚙', route: ['/operaciones'] },
      { label: 'Empleados', icon: '♙', route: ['/empleados/listaempleados'] },
      { label: 'Clientes', icon: '◎', route: ['/clientes/listaclientes'] },
      { label: 'Mi perfil', icon: '◎', route: ['/admin/profile'] },
    ];
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  private async loadProfile(): Promise<void> {
    try {
      const profile = await firstValueFrom(this.getCurrentUser.execute());
      this.session.setProfile(profile);
    } catch {
      // The role and persisted session remain usable if the profile endpoint fails.
    }
  }

  async logout(): Promise<void> {
    this.loading.set(true);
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
