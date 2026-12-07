import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserRole } from '../../../domain/enums/user-role';
import { SessionService } from '../../../core/auth/services/session.service';
import { WorkspaceHeaderComponent } from '../workspace-header/workspace-header.component';

interface WorkspaceNavigationItem {
  label: string;
  icon: string;
  route: string[];
}

@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, WorkspaceHeaderComponent],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/">
          <span class="brand-mark">b</span><span>bitcare</span>
        </a>
        <div class="workspace-label">ESPACIO DE TRABAJO</div>
        <nav class="dashboard-nav" aria-label="Navegación principal">
          <a
            class="nav-link"
            [routerLink]="dashboardRoute"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
            <span>◫</span>
            Dashboard
          </a>
          @for (item of navigationItems; track item.label) {
            <a
              class="nav-link"
              [routerLink]="item.route"
              routerLinkActive="nav-link-active"
              ariaCurrentWhenActive="page"
            >
              <span>{{ item.icon }}</span>
              {{ item.label }}
            </a>
          }
          <a
            class="nav-link"
            [routerLink]="profileRoute"
            routerLinkActive="nav-link-active"
            ariaCurrentWhenActive="page"
          >
            <span>◎</span>
            Mi perfil
          </a>
        </nav>
        <div class="sidebar-bottom"><span class="sidebar-note">Tu cuidado, conectado.</span></div>
      </aside>
      <section class="dashboard-main">
        <app-workspace-header />
        <ng-content />
      </section>
    </div>
  `,
})
export class WorkspaceLayoutComponent {
  private readonly session = inject(SessionService);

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

  get navigationItems(): WorkspaceNavigationItem[] {
    switch (this.session.role()) {
      case UserRole.ADMIN:
        return [
          { label: 'Órdenes de trabajo', icon: '▤', route: ['/ordenes-trabajo'] },
          { label: 'Operaciones', icon: '⚙', route: ['/operaciones'] },
          { label: 'Empleados', icon: '♙', route: ['/empleados/listaempleados'] },
          { label: 'Clientes', icon: '◎', route: ['/clientes/listaclientes'] },
        ];
      case UserRole.EMPLOYEE:
        return [
          { label: 'Órdenes de trabajo', icon: '▤', route: ['/ordenes-trabajo'] },
          { label: 'Operaciones', icon: '⚙', route: ['/operaciones'] },
          { label: 'Clientes', icon: '◎', route: ['/clientes/listaclientes'] },
        ];
      default:
        return [];
    }
  }
}
