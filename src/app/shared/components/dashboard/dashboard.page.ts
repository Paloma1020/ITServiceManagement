import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { DispositivoDetalle } from '../../../domain/entities/dispositivo-detalle';
import { DispositivosRepository } from '../../../domain/repositories/dispositivos.repository';
import { UserRole } from '../../../domain/enums/user-role';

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
  imports: [RouterLink, RouterLinkActive],
  styles: [
    `
      .devices-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
        gap: 1rem;
      }

      .device-card {
        padding: 1.25rem;
        border: 1px solid var(--color-border);
        border-radius: 0.875rem;
        background: #fff;
        box-shadow: var(--shadow-card);
      }

      .device-card h3 {
        margin: 0 0 0.35rem;
      }

      .device-card > p {
        margin: 0 0 1rem;
        color: var(--color-muted);
      }

      .device-card dl {
        display: grid;
        grid-template-columns: minmax(7rem, auto) 1fr;
        gap: 0.65rem 0.85rem;
        margin: 0;
        font-size: 0.85rem;
      }

      .device-card dt {
        color: var(--color-muted);
      }

      .device-card dd {
        margin: 0;
        overflow-wrap: anywhere;
      }
    `,
  ],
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
            [routerLink]="['/', section, 'dashboard']"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            <span>◫</span>
            Dashboard
          </a>

          @for (item of futureItems; track item.label) {
            <a class="nav-link" [routerLink]="item.route" routerLinkActive="nav-link-active">
              <span>{{ item.icon }}</span>
              {{ item.label }}
            </a>
          }
        </nav>
        <div class="sidebar-bottom"><span class="sidebar-note">Tu cuidado, conectado.</span></div>
      </aside>
      <section class="dashboard-main">
        <header class="dashboard-header">
          <div class="dashboard-search">
            <span aria-hidden="true">⌕</span>
            <input
              id="dashboard-search"
              type="search"
              placeholder="Buscar en tu espacio"
              [value]="searchQuery()"
              (input)="updateSearch($event)"
              autocomplete="off"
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
            <div class="user-meta">
              <strong
                >{{ profile()?.nombre ?? 'Sesión activa' }} {{ profile()?.apellidos ?? '' }}</strong
              ><span>{{ profile()?.email ?? roleLabel }}</span>
            </div>
            <div class="user-menu-dropdown">
              <button
                class="user-avatar"
                type="button"
                aria-label="Abrir menú de usuario"
                aria-controls="user-profile-menu"
                [attr.aria-expanded]="userMenuOpen()"
                (click)="userMenuOpen.update((open) => !open)"
              >
                {{ profile()?.nombre?.slice(0, 1) ?? roleLabel.slice(0, 1) }}
              </button>
              @if (userMenuOpen()) {
                <nav id="user-profile-menu" class="user-profile-menu" aria-label="Menú de usuario">
                  <a [routerLink]="profileRoute" (click)="userMenuOpen.set(false)">Mi perfil</a>
                </nav>
              }
            </div>
            <button class="logout-button" type="button" (click)="logout()" [disabled]="loading()">
              Cerrar sesión
            </button>
          </div>
        </header>
        <main class="dashboard-content">
          <span class="eyebrow">TU ESPACIO BITCARE</span>
          <div class="dashboard-title-row">
            <div>
              <h1>{{ title }}</h1>
              <p>Bienvenido/a, {{ profile()?.nombre ?? roleLabel }}. Nos alegra tenerte aquí.</p>
            </div>
            <span class="welcome-icon" aria-hidden="true">✳</span>
          </div>
          @if (error()) {
            <div class="notice notice-error" role="alert">{{ error() }}</div>
          }
          <section class="welcome-card">
            <div class="welcome-card-copy">
              <span class="welcome-card-icon">✦</span>
              <h2>Todo empieza con una buena conexión.</h2>
              <p>
                Este espacio está preparado para ayudarte a tener la información importante siempre
                a mano.
              </p>
            </div>
            <div class="welcome-decoration" aria-hidden="true">
              <span>+</span><span>✦</span><span>•</span>
            </div>
          </section>
          @if (section !== 'client') {
            <div class="dashboard-section-heading">
              <div>
                <h2>Tu espacio de trabajo</h2>
                <p>Accede directamente a las herramientas disponibles.</p>
              </div>
            </div>
          }

          @if (section === 'client') {
            <section aria-labelledby="client-devices-title">
              <div class="dashboard-section-heading">
                <div>
                  <h2 id="client-devices-title">Dispositivos</h2>
                  <p>
                    Consulta la información de tus dispositivos.
                    @if (!devicesLoading() && !devicesError()) {
                      {{ clientDevices().length }} registrados.
                    }
                  </p>
                </div>
                <button
                  class="records-retry"
                  type="button"
                  (click)="loadClientDevices()"
                  [disabled]="devicesLoading()"
                >
                  {{ devicesLoading() ? 'Cargando…' : 'Actualizar' }}
                </button>
              </div>

              @if (devicesError()) {
                <div class="notice notice-error records-error" role="alert">
                  <span>{{ devicesError() }}</span>
                  <button
                    class="records-retry"
                    type="button"
                    (click)="loadClientDevices()"
                    [disabled]="devicesLoading()"
                  >
                    Reintentar
                  </button>
                </div>
              } @else if (devicesLoading()) {
                <p class="records-state" role="status">Cargando dispositivos…</p>
              } @else {
                <p class="notice" role="note">
                  El contrato actual de dispositivos no incluye un campo de estado. Se mostrará
                  cuando el backend confirme ese dato.
                </p>
                <div class="devices-list">
                  @for (device of clientDevices(); track device.numeroDispositivo) {
                    <article class="device-card">
                      <h3>{{ device.tipo }} · {{ device.numeroDispositivo }}</h3>
                      <p>
                        {{ device.marca || 'Marca no indicada' }}
                        {{ device.modelo || '' }}
                      </p>
                      <dl>
                        <dt>Número de serie</dt>
                        <dd>{{ device.numSerie || '—' }}</dd>
                        <dt>Cliente</dt>
                        <dd>{{ device.nombreCliente }} · {{ device.idCliente }}</dd>
                        <dt>Descripción</dt>
                        <dd>{{ device.descripcion || '—' }}</dd>
                        <dt>Fecha de registro</dt>
                        <dd>{{ device.fechaRegistro }}</dd>
                      </dl>
                    </article>
                  } @empty {
                    <p class="records-state">No tienes dispositivos registrados.</p>
                  }
                </div>
              }
            </section>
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
      </section>
    </div>
  `,
})
export class DashboardPage implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly devicesRepository = inject(DispositivosRepository);
  readonly profile = this.session.profile;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) section!: DashboardSection;
  readonly icons = ['◎', '⌘', '↗'];
  readonly loading = signal(false);
  readonly error = signal('');
  readonly clientDevices = signal<DispositivoDetalle[]>([]);
  readonly devicesLoading = signal(false);
  readonly devicesError = signal('');

  ngOnInit(): void {
    if (this.section === 'client') {
      this.loadClientDevices();
    }
  }

  async loadClientDevices(): Promise<void> {
    this.devicesLoading.set(true);
    this.devicesError.set('');
    try {
      this.clientDevices.set(
        await firstValueFrom(this.devicesRepository.getAssignedToCurrentClient()),
      );
    } catch (error: unknown) {
      this.devicesError.set(
        error instanceof Error ? error.message : 'No se pudieron cargar tus dispositivos.',
      );
    } finally {
      this.devicesLoading.set(false);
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
        {
          label: 'Configuración',
          icon: '⚙',
          description: 'Administra la configuración de Bitcare.',
          route: ['/admin/settings'],
        },
        {
          label: 'Informes',
          icon: '▤',
          description: 'Consulta informes y estadísticas.',
          route: ['/admin/reports'],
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
          label: 'Clientes',
          icon: '◎',
          description: 'Consulta y busca los clientes registrados.',
          route: ['/clientes/listaclientes'],
        },
        {
          label: 'Tareas',
          icon: '⌘',
          description: 'Consulta y gestiona tus tareas.',
          route: ['/employee/tasks'],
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

    return [dashboardItem, profileItem].filter((item) =>
      `${item.label} ${item.description}`.toLowerCase().includes(query),
    );
  }

  updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  get profileRoute(): string[] {
    return [`/${this.section}/profile`];
  }

  get settingsRoute(): string[] {
    return [`/${this.section}/settings`];
  }
}
