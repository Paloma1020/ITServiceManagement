import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AccessTokenPort } from './application/ports/access-token.port';
import { SessionStatePort } from './application/ports/session-state.port';
import { GetCurrentUserUseCase } from './application/use-cases/auth/get-current-user.use-case';
import { ListClientesUseCase } from './application/use-cases/clientes/list-clientes.use-case';
import { ListDispositivosClienteActualUseCase } from './application/use-cases/dispositivos/list-dispositivos-cliente-actual.use-case';
import { ListEmpleadosUseCase } from './application/use-cases/empleados/list-empleados.use-case';
import { ListOrdenesTrabajoUseCase } from './application/use-cases/ordenes-trabajo/list-ordenes-trabajo.use-case';
import { LoginUseCase } from './application/use-cases/auth/login.use-case';
import { LogoutUseCase } from './application/use-cases/auth/logout.use-case';
import { RegisterUseCase } from './application/use-cases/auth/register.use-case';
import { AuthRepository } from './domain/repositories/auth.repository';
import { ClientesRepository } from './domain/repositories/clientes.repository';
import { EmpleadosRepository } from './domain/repositories/empleados.repository';
import { DispositivosRepository } from './domain/repositories/dispositivos.repository';
import { OrdenesTrabajoRepository } from './domain/repositories/ordenes-trabajo.repository';
import {
  AuthHttpRepository,
  ClientesHttpRepository,
  DispositivosHttpRepository,
  EmpleadosHttpRepository,
  OrdenesTrabajoHttpRepository,
} from './infrastructure/repositories';
import { TokenService } from './infrastructure/security/token.service';
import { SessionService } from './core/auth/services/session.service';
import { routes } from './app.routes';
import { authInterceptor } from './infrastructure/http/auth.interceptor';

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
      provide: ListEmpleadosUseCase,
      useFactory: () => new ListEmpleadosUseCase(inject(EmpleadosRepository)),
    },
    {
      provide: ListDispositivosClienteActualUseCase,
      useFactory: () => new ListDispositivosClienteActualUseCase(inject(DispositivosRepository)),
    },
    {
      provide: ListOrdenesTrabajoUseCase,
      useFactory: () => new ListOrdenesTrabajoUseCase(inject(OrdenesTrabajoRepository)),
    },
    { provide: AuthRepository, useExisting: AuthHttpRepository },
    { provide: ClientesRepository, useExisting: ClientesHttpRepository },
    { provide: EmpleadosRepository, useExisting: EmpleadosHttpRepository },
    { provide: DispositivosRepository, useExisting: DispositivosHttpRepository },
    { provide: OrdenesTrabajoRepository, useExisting: OrdenesTrabajoHttpRepository },
  ],
};
