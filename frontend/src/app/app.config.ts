import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AccessTokenPort } from './application/ports/access-token.port';
import { SessionStatePort } from './application/ports/session-state.port';
import { GetCurrentUserUseCase } from './application/use-cases/auth/get-current-user.use-case';
import { ListClientesUseCase } from './application/use-cases/clientes/list-clientes.use-case';
import { GetClienteUseCase } from './application/use-cases/clientes/get-cliente.use-case';
import { ListDispositivosClienteActualUseCase } from './application/use-cases/dispositivos/list-dispositivos-cliente-actual.use-case';
import { UpdateDispositivoUseCase } from './application/use-cases/dispositivos/update-dispositivo.use-case';
import { ListEmpleadosUseCase } from './application/use-cases/empleados/list-empleados.use-case';
import { GetEmpleadoUseCase } from './application/use-cases/empleados/get-empleado.use-case';
import { ListOrdenesTrabajoUseCase } from './application/use-cases/ordenes-trabajo/list-ordenes-trabajo.use-case';
import { GetOrdenTrabajoUseCase } from './application/use-cases/ordenes-trabajo/get-orden-trabajo.use-case';
import { UpdateOrdenTrabajoUseCase } from './application/use-cases/ordenes-trabajo/update-orden-trabajo.use-case';
import { UpdateEstadoOrdenTrabajoUseCase } from './application/use-cases/ordenes-trabajo/update-estado-orden-trabajo.use-case';
import { CreateOrdenTrabajoUseCase } from './application/use-cases/ordenes-trabajo/create-orden-trabajo.use-case';
import { LoginUseCase } from './application/use-cases/auth/login.use-case';
import { LogoutUseCase } from './application/use-cases/auth/logout.use-case';
import { RegisterUseCase } from './application/use-cases/auth/register.use-case';
import { AuthRepository } from './domain/repositories/auth.repository';
import { ClientesRepository } from './domain/repositories/clientes.repository';
import { EmpleadosRepository } from './domain/repositories/empleados.repository';
import { DispositivosRepository } from './domain/repositories/dispositivos.repository';
import { OrdenesTrabajoRepository } from './domain/repositories/ordenes-trabajo.repository';
import { OperacionesRepository } from './domain/repositories/operaciones.repository';
import { NotificacionesRepository } from './domain/repositories/notificaciones.repository';
import { GetOperacionUseCase } from './application/use-cases/operaciones/get-operacion.use-case';
import {
  AuthHttpRepository,
  ClientesHttpRepository,
  DispositivosHttpRepository,
  EmpleadosHttpRepository,
  OrdenesTrabajoHttpRepository,
  OperacionesHttpRepository,
  NotificacionesHttpRepository,
} from './infrastructure/repositories';
import { TokenService } from './infrastructure/security/token.service';
import { SessionService } from './core/auth/services/session.service';
import { routes } from './app.routes';
import { authInterceptor } from './infrastructure/http/auth.interceptor';
import { ChangePasswordUseCase } from './application/use-cases/auth/change-password.use-case';
import { UpdateProfileUseCase } from './application/use-cases/auth/update-profile.use-case';
import { CreateClienteUseCase } from './application/use-cases/clientes/create-cliente.use-case';
import { UpdateClienteUseCase } from './application/use-cases/clientes/update-cliente.use-case';
import { DeleteClienteUseCase } from './application/use-cases/clientes/delete-cliente.use-case';
import { RegisterClienteDispositivoUseCase } from './application/use-cases/clientes/register-cliente-dispositivo.use-case';
import { DeleteClienteDispositivoUseCase } from './application/use-cases/clientes/delete-cliente-dispositivo.use-case';
import { CreateEmpleadoUseCase } from './application/use-cases/empleados/create-empleado.use-case';
import { UpdateEmpleadoUseCase } from './application/use-cases/empleados/update-empleado.use-case';
import { DeleteEmpleadoUseCase } from './application/use-cases/empleados/delete-empleado.use-case';
import { ListDispositivosUseCase } from './application/use-cases/dispositivos/list-dispositivos.use-case';
import { GetDispositivoUseCase } from './application/use-cases/dispositivos/get-dispositivo.use-case';
import { ListOperacionesUseCase } from './application/use-cases/operaciones/list-operaciones.use-case';
import { DeleteOrdenTrabajoUseCase } from './application/use-cases/ordenes-trabajo/delete-orden-trabajo.use-case';
import { RegisterOperacionUseCase } from './application/use-cases/ordenes-trabajo/register-operacion.use-case';
import { DeleteOperacionUseCase } from './application/use-cases/ordenes-trabajo/delete-operacion.use-case';
import { UpdateOperacionUseCase } from './application/use-cases/operaciones/update-operacion.use-case';
import { UpdateOperacionEstadoUseCase } from './application/use-cases/operaciones/update-operacion-estado.use-case';
import { ListMisNotificacionesUseCase } from './application/use-cases/notificaciones/list-mis-notificaciones.use-case';
import { DeleteNotificacionUseCase } from './application/use-cases/notificaciones/delete-notificacion.use-case';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    { provide: AccessTokenPort, useExisting: TokenService },
    { provide: SessionStatePort, useExisting: SessionService },
    { provide: LoginUseCase, useFactory: () => new LoginUseCase(inject(AuthRepository)) },
    { provide: RegisterUseCase, useFactory: () => new RegisterUseCase(inject(AuthRepository)) },
    { provide: LogoutUseCase, useFactory: () => new LogoutUseCase(inject(AuthRepository)) },
    {
      provide: GetCurrentUserUseCase,
      useFactory: () => new GetCurrentUserUseCase(inject(AuthRepository)),
    },
    {
      provide: ListClientesUseCase,
      useFactory: () => new ListClientesUseCase(inject(ClientesRepository)),
    },
    {
      provide: GetClienteUseCase,
      useFactory: () => new GetClienteUseCase(inject(ClientesRepository)),
    },
    {
      provide: ListEmpleadosUseCase,
      useFactory: () => new ListEmpleadosUseCase(inject(EmpleadosRepository)),
    },
    {
      provide: GetEmpleadoUseCase,
      useFactory: () => new GetEmpleadoUseCase(inject(EmpleadosRepository)),
    },
    {
      provide: ListDispositivosClienteActualUseCase,
      useFactory: () => new ListDispositivosClienteActualUseCase(inject(DispositivosRepository)),
    },
    {
      provide: ListMisNotificacionesUseCase,
      useFactory: () => new ListMisNotificacionesUseCase(inject(NotificacionesRepository)),
    },
    {
      provide: DeleteNotificacionUseCase,
      useFactory: () => new DeleteNotificacionUseCase(inject(NotificacionesRepository)),
    },
    {
      provide: UpdateDispositivoUseCase,
      useFactory: () => new UpdateDispositivoUseCase(inject(DispositivosRepository)),
    },
    {
      provide: ListOrdenesTrabajoUseCase,
      useFactory: () => new ListOrdenesTrabajoUseCase(inject(OrdenesTrabajoRepository)),
    },
    {
      provide: GetOrdenTrabajoUseCase,
      useFactory: () => new GetOrdenTrabajoUseCase(inject(OrdenesTrabajoRepository)),
    },
    {
      provide: GetOperacionUseCase,
      useFactory: () => new GetOperacionUseCase(inject(OperacionesRepository)),
    },
    {
      provide: UpdateOrdenTrabajoUseCase,
      useFactory: () => new UpdateOrdenTrabajoUseCase(inject(OrdenesTrabajoRepository)),
    },
    {
      provide: UpdateEstadoOrdenTrabajoUseCase,
      useFactory: () => new UpdateEstadoOrdenTrabajoUseCase(inject(OrdenesTrabajoRepository)),
    },
    {
      provide: CreateOrdenTrabajoUseCase,
      useFactory: () => new CreateOrdenTrabajoUseCase(inject(OrdenesTrabajoRepository)),
    },
    { provide: ChangePasswordUseCase, useFactory: () => new ChangePasswordUseCase(inject(AuthRepository)) },
    { provide: UpdateProfileUseCase, useFactory: () => new UpdateProfileUseCase(inject(AuthRepository)) },
    { provide: CreateClienteUseCase, useFactory: () => new CreateClienteUseCase(inject(ClientesRepository)) },
    { provide: UpdateClienteUseCase, useFactory: () => new UpdateClienteUseCase(inject(ClientesRepository)) },
    { provide: DeleteClienteUseCase, useFactory: () => new DeleteClienteUseCase(inject(ClientesRepository)) },
    { provide: RegisterClienteDispositivoUseCase, useFactory: () => new RegisterClienteDispositivoUseCase(inject(ClientesRepository)) },
    { provide: DeleteClienteDispositivoUseCase, useFactory: () => new DeleteClienteDispositivoUseCase(inject(ClientesRepository)) },
    { provide: CreateEmpleadoUseCase, useFactory: () => new CreateEmpleadoUseCase(inject(EmpleadosRepository)) },
    { provide: UpdateEmpleadoUseCase, useFactory: () => new UpdateEmpleadoUseCase(inject(EmpleadosRepository)) },
    { provide: DeleteEmpleadoUseCase, useFactory: () => new DeleteEmpleadoUseCase(inject(EmpleadosRepository)) },
    { provide: ListDispositivosUseCase, useFactory: () => new ListDispositivosUseCase(inject(DispositivosRepository)) },
    { provide: GetDispositivoUseCase, useFactory: () => new GetDispositivoUseCase(inject(DispositivosRepository)) },
    { provide: ListOperacionesUseCase, useFactory: () => new ListOperacionesUseCase(inject(OperacionesRepository)) },
    { provide: UpdateOperacionUseCase, useFactory: () => new UpdateOperacionUseCase(inject(OperacionesRepository)) },
    { provide: UpdateOperacionEstadoUseCase, useFactory: () => new UpdateOperacionEstadoUseCase(inject(OperacionesRepository)) },
    { provide: DeleteOrdenTrabajoUseCase, useFactory: () => new DeleteOrdenTrabajoUseCase(inject(OrdenesTrabajoRepository)) },
    { provide: RegisterOperacionUseCase, useFactory: () => new RegisterOperacionUseCase(inject(OrdenesTrabajoRepository)) },
    { provide: DeleteOperacionUseCase, useFactory: () => new DeleteOperacionUseCase(inject(OrdenesTrabajoRepository)) },
    { provide: AuthRepository, useExisting: AuthHttpRepository },
    { provide: ClientesRepository, useExisting: ClientesHttpRepository },
    { provide: EmpleadosRepository, useExisting: EmpleadosHttpRepository },
    { provide: DispositivosRepository, useExisting: DispositivosHttpRepository },
    { provide: OrdenesTrabajoRepository, useExisting: OrdenesTrabajoHttpRepository },
    { provide: OperacionesRepository, useExisting: OperacionesHttpRepository },
    { provide: NotificacionesRepository, useExisting: NotificacionesHttpRepository },
  ],
};
