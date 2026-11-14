import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AuthRepository } from './domain/repositories/auth.repository';
import { ClientesRepository } from './domain/repositories/clientes.repository';
import { EmpleadosRepository } from './domain/repositories/empleados.repository';
import { DispositivosRepository } from './domain/repositories/dispositivos.repository';
import { OrdenesTrabajoRepository } from './domain/repositories/ordenes-trabajo.repository';
import { AuthHttpRepository } from './infrastructure/repositories/auth-http.repository';
import { ClientesHttpRepository } from './infrastructure/repositories/clientes-http.repository';
import { EmpleadosHttpRepository } from './infrastructure/repositories/empleados-http.repository';
import { DispositivosHttpRepository } from './infrastructure/repositories/dispositivos-http.repository';
import { OrdenesTrabajoHttpRepository } from './infrastructure/repositories/ordenes-trabajo-http.repository';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    { provide: AuthRepository, useExisting: AuthHttpRepository },
    { provide: ClientesRepository, useExisting: ClientesHttpRepository },
    { provide: EmpleadosRepository, useExisting: EmpleadosHttpRepository },
    { provide: DispositivosRepository, useExisting: DispositivosHttpRepository },
    { provide: OrdenesTrabajoRepository, useExisting: OrdenesTrabajoHttpRepository },
  ],
};
