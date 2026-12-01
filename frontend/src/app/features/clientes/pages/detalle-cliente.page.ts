import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { GetClienteUseCase } from '../../../application/use-cases/clientes/get-cliente.use-case';
import { AuthService } from '../../../core/auth/services/auth.service';
import { SessionService } from '../../../core/auth/services/session.service';
import { Cliente } from '../../../domain/entities/cliente';
import { UserRole } from '../../../domain/enums/user-role';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard-shell">
      <aside class="sidebar">
        <a class="brand dashboard-brand" routerLink="/">
          <span class="brand-mark">b</span><span>bitcare</span>
        </a>
        <div class="workspace-label">ESPACIO DE TRABAJO</div>
        <nav class="dashboard-nav" aria-label="Navegación principal">
          <a class="nav-link" [routerLink]="dashboardRoute">
            <span>◫</span>
            Dashboard
          </a>
          <a class="nav-link" routerLink="/ordenes-trabajo">
            <span>▤</span>
            Órdenes de trabajo
          </a>
          <a class="nav-link" routerLink="/empleados/listaempleados">
            <span>♙</span>
            Empleados
          </a>
          <a class="nav-link nav-link-active" routerLink="/clientes/listaclientes" aria-current="page">
            <span>◎</span>
            Clientes
          </a>
        </nav>
        <div class="sidebar-bottom"><span class="sidebar-note">Tu cuidado, conectado.</span></div>
      </aside>

      <section class="dashboard-main">
        <header class="dashboard-header">
          <div class="user-menu">
            <div class="user-meta">
              <strong>{{ profile()?.nombre ?? 'Sesión activa' }} {{ profile()?.apellidos ?? '' }}</strong>
              <span>{{ profile()?.email ?? roleLabel }}</span>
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

        <main class="dashboard-content">
          <a class="record-back-link" routerLink="/clientes/listaclientes">
            ← Volver a clientes
          </a>
          <span class="eyebrow">GESTIÓN DE CLIENTES</span>
          <div class="dashboard-title-row">
            <div>
              <h1>Detalle del cliente</h1>
              <p>Consulta la información del cliente y sus dispositivos asociados.</p>
            </div>
            <span class="welcome-icon" aria-hidden="true">◎</span>
          </div>

          @if (error()) {
            <div class="notice notice-error records-error" role="alert">
              <span>{{ error() }}</span>
              <button class="records-retry" type="button" (click)="loadClient()">Reintentar</button>
            </div>
          } @else if (loading()) {
            <p class="records-state" role="status">Cargando cliente…</p>
          } @else if (client(); as item) {
            <article class="record-detail" aria-label="Información del cliente">
              <section class="record-detail-section" aria-labelledby="client-info-title">
                <h2 id="client-info-title">{{ item.nombre }} {{ item.apellidos }}</h2>
                <dl>
                  <dt>Número de cliente</dt>
                  <dd>{{ item.numeroCliente }}</dd>
                  <dt>Email</dt>
                  <dd>{{ item.email || '—' }}</dd>
                  <dt>Fecha de nacimiento</dt>
                  <dd>{{ item.fechaNacimiento }}</dd>
                  <dt>Teléfono</dt>
                  <dd>{{ item.telefono || '—' }}</dd>
                  <dt>Teléfono empresa</dt>
                  <dd>{{ item.telefonoEmpresa || '—' }}</dd>
                  <dt>Dirección</dt>
                  <dd>{{ item.direccion || '—' }}</dd>
                </dl>
              </section>
              <section class="record-detail-section" aria-labelledby="client-devices-title">
                <h2 id="client-devices-title">
                  Dispositivos ({{ item.dispositivos?.length ?? 0 }})
                </h2>
                @for (device of item.dispositivos ?? []; track device.numeroDispositivo) {
                  <article class="record-detail-item">
                    <h3>{{ device.tipo }} · {{ device.numeroDispositivo }}</h3>
                    <dl>
                      <dt>Marca</dt>
                      <dd>{{ device.marca || '—' }}</dd>
                      <dt>Modelo</dt>
                      <dd>{{ device.modelo || '—' }}</dd>
                      <dt>Número de serie</dt>
                      <dd>{{ device.numSerie || '—' }}</dd>
                      <dt>Fecha de registro</dt>
                      <dd>{{ device.fechaRegistro }}</dd>
                      <dt>Descripción</dt>
                      <dd>{{ device.descripcion || '—' }}</dd>
                    </dl>
                  </article>
                } @empty {
                  <p class="records-state">Este cliente no tiene dispositivos asociados.</p>
                }
              </section>
            </article>
          }
        </main>
      </section>
    </div>
  `,
  styles: [
    `
      .record-back-link {
        display: inline-block;
        margin-bottom: 1rem;
      }

      .record-detail {
        margin-top: 1.25rem;
        padding: 1.25rem;
        border: 1px solid var(--color-border, #e5e7eb);
        border-radius: 0.875rem;
        background: var(--color-surface, #fff);
      }

      .record-detail-section + .record-detail-section {
        margin-top: 1.25rem;
        padding-top: 1.25rem;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .record-detail-section h2 {
        margin: 0 0 1rem;
      }

      .record-detail-section dl {
        display: grid;
        grid-template-columns: minmax(8rem, auto) 1fr;
        gap: 0.75rem 1rem;
        margin: 0;
      }

      .record-detail-section dt {
        color: var(--color-text-muted, #6b7280);
      }

      .record-detail-section dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      .record-detail-item {
        padding: 1rem 0;
        border-top: 1px solid var(--color-border, #e5e7eb);
      }

      .record-detail-item:first-of-type {
        border-top: 0;
      }

      @media (max-width: 640px) {
        .record-detail-section dl {
          grid-template-columns: 1fr;
          gap: 0.35rem;
        }

        .record-detail-section dd {
          margin-bottom: 0.65rem;
        }
      }
    `,
  ],
})
export class DetalleClientePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly getCliente = inject(GetClienteUseCase);

  readonly profile = this.session.profile;
  readonly client = signal<Cliente | null>(null);
  readonly loading = signal(false);
  readonly logoutLoading = signal(false);
  readonly error = signal('');

  get roleLabel(): string {
    return this.session.role() === UserRole.ADMIN ? 'Administrador' : 'Empleado';
  }

  get dashboardRoute(): string[] {
    return this.session.role() === UserRole.ADMIN ? ['/admin/dashboard'] : ['/employee/dashboard'];
  }

  ngOnInit(): void {
    void this.loadClient();
  }

  async loadClient(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam === null ? Number.NaN : Number(idParam);
    if (!Number.isSafeInteger(id) || id <= 0) {
      this.error.set('No se ha indicado un ID válido para el cliente.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.client.set(null);
    try {
      this.client.set(await firstValueFrom(this.getCliente.execute(id)));
    } catch (error: unknown) {
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cargar el detalle del cliente.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  async logout(): Promise<void> {
    this.logoutLoading.set(true);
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
