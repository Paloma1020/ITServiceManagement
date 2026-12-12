import { Component, inject, Input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { UserRole } from '../../../domain/enums/user-role';
import { WorkspaceLayoutComponent } from '../workspace-layout/workspace-layout.component';

type DashboardSection = 'admin' | 'employee' | 'client';
interface DashboardItem {
  label: string;
  icon: string;
  description: string;
  route: string[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, WorkspaceLayoutComponent],
  template: `
    <app-workspace-layout>
      <main class="dashboard-content">
        <span class="eyebrow">Bienvenido/a</span>
        <div class="dashboard-title-row">
          <div>
            <h1>{{ title }}</h1>
            <p>Bienvenido/a, {{ profile()?.nombre ?? roleLabel }}. Nos alegra tenerte aquí.</p>
          </div>
        </div>
        @if (error()) {
          <div class="notice notice-error" role="alert">{{ error() }}</div>
        }
        @if (section !== 'client') {
          <section class="welcome-card">
            <div class="welcome-card-copy">
              <h2>Todo empieza con una buena conexión.</h2>
              <p>
                Este espacio está preparado para ayudarte a tener la información importante siempre
                a mano.
              </p>
            </div>
          </section>

          <div class="dashboard-section-heading">
            <div>
              <h2>Tu espacio de trabajo</h2>
              <p>Accede directamente a las herramientas disponibles.</p>
            </div>
          </div>
        }

        @if (section === 'client') {
          <section class="welcome-card">
            <div class="welcome-card-copy">
              <h2>Todo empieza con una buena conexión.</h2>
              <p>
                Este espacio está preparado para ayudarte a tener la información importante siempre
                a mano.
              </p>
            </div>
          </section>
          <ng-content />
        } @else {
          <div class="feature-grid">
            @for (item of futureItems; track item.label) {
              <a class="feature-card" [routerLink]="item.route">
                <span class="feature-icon">{{ item.icon }}</span>

                <div>
                  <h3>{{ item.label }}</h3>
                  <p>{{ item.description }}</p>
                </div>

                <span class="feature-arrow">↗</span>
              </a>
            }
          </div>
        }
      </main>
    </app-workspace-layout>
  `,
})
export class DashboardPage {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  readonly profile = this.session.profile;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) section!: DashboardSection;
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

  get futureItems(): DashboardItem[] {
    const items: Record<DashboardSection, DashboardItem[]> = {
      admin: [
        {
          label: 'Órdenes de trabajo',
          icon: '▤',
          description: 'Consulta las órdenes y su estado.',
          route: ['/ordenes-trabajo'],
        },
        {
          label: 'Operaciones',
          icon: '⚙',
          description: 'Consulta y gestiona tus operaciones asignadas.',
          route: ['/operaciones'],
        },
        {
          label: 'Empleados',
          icon: '♙',
          description: 'Consulta el equipo y sus datos profesionales.',
          route: ['/empleados/listaempleados'],
        },
        {
          label: 'Clientes',
          icon: '◎',
          description: 'Consulta y busca los clientes registrados.',
          route: ['/clientes/listaclientes'],
        },
      ],
      employee: [
        {
          label: 'Órdenes de trabajo',
          icon: '▤',
          description: 'Consulta las órdenes que tienes asignadas.',
          route: ['/ordenes-trabajo'],
        },
        {
          label: 'Operaciones',
          icon: '⚙',
          description: 'Consulta y gestiona tus operaciones asignadas.',
          route: ['/operaciones'],
        },
        {
          label: 'Clientes',
          icon: '◎',
          description: 'Consulta y busca los clientes registrados.',
          route: ['/clientes/listaclientes'],
        },
        {
          label: 'Mi perfil',
          icon: '◎',
          description: 'Consulta y actualiza tu información.',
          route: ['/employee/profile'],
        },
      ],

      client: [],
    };
    return items[this.section];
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

  readonly searchQuery = signal('');
  readonly userMenuOpen = signal(false);

  get searchResults(): DashboardItem[] {
    const query = this.searchQuery().trim().toLowerCase();

    const dashboardItem: DashboardItem = {
      label: 'Dashboard',
      icon: '◫',
      description: 'Página principal de tu espacio.',
      route: ['/', this.section, 'dashboard'],
    };
    const profileItem: DashboardItem = {
      label: 'Mi perfil',
      icon: '◎',
      description: 'Consulta tu perfil.',
      route: this.profileRoute,
    };

    return [dashboardItem, ...this.futureItems, profileItem].filter((item) =>
      `${item.label} ${item.description}`.toLowerCase().includes(query),
    );
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  get profileRoute(): string[] {
    return [`/${this.section}/profile`];
  }
}
