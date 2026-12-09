import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/guards/auth.guards';
import { UserRole } from './domain/enums/user-role';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/pages/home.page').then((page) => page.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login.page').then((page) => page.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/pages/register.page').then((page) => page.RegisterPage),
  },
  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./features/admin/pages/admin-dashboard.page').then((page) => page.AdminDashboardPage),
    canActivate: [authGuard, roleGuard],
    data: { title: 'Panel de Administración', section: 'admin', role: UserRole.ADMIN },
  },
  {
    path: 'admin/profile',
    loadComponent: () =>
      import('./shared/components/profile/profile.page').then((page) => page.ProfilePage),
    canActivate: [authGuard, roleGuard],
    data: { role: UserRole.ADMIN },
  },
  {
    path: 'employee/dashboard',
    loadComponent: () =>
      import('./features/employee/pages/employee-dashboard.page').then(
        (page) => page.EmployeeDashboardPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { title: 'Panel de Empleado', section: 'employee', role: UserRole.EMPLOYEE },
  },
  {
    path: 'employee/profile',
    loadComponent: () =>
      import('./shared/components/profile/profile.page').then((page) => page.ProfilePage),
    canActivate: [authGuard, roleGuard],
    data: { role: UserRole.EMPLOYEE },
  },
  {
    path: 'ordenes-trabajo/crear',
    loadComponent: () =>
      import('./features/ordenes-trabajo/pages/crear-orden-trabajo.page').then(
        (page) => page.CrearOrdenTrabajoPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'ordenes-trabajo/:id',
    loadComponent: () =>
      import('./features/ordenes-trabajo/pages/detalle-orden.page').then(
        (page) => page.DetalleOrdenPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'operaciones/:id',
    loadComponent: () =>
      import('./features/ordenes-trabajo/pages/detalle-operacion.page').then(
        (page) => page.DetalleOperacionPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'operaciones',
    loadComponent: () =>
      import('./features/ordenes-trabajo/pages/operaciones.page').then(
        (page) => page.OperacionesPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'ordenes-trabajo',
    loadComponent: () =>
      import('./features/ordenes-trabajo/pages/ordenes-trabajo.page').then(
        (page) => page.OrdenesTrabajoPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'clientes/crear',
    loadComponent: () =>
      import('./features/clientes/pages/crear-cliente.page').then(
        (page) => page.CrearClientePage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'clientes/listaclientes/:id',
    loadComponent: () =>
      import('./features/clientes/pages/detalle-cliente.page').then(
        (page) => page.DetalleClientePage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'clientes/listaclientes',
    loadComponent: () =>
      import('./features/clientes/pages/clientes.page').then((page) => page.ClientesPage),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'empleados/crear',
    loadComponent: () =>
      import('./features/admin/pages/crear-empleado.page').then(
        (page) => page.CrearEmpleadoPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { role: UserRole.ADMIN },
  },
  {
    path: 'empleados/listaempleados/:id',
    loadComponent: () =>
      import('./features/admin/pages/empleados.page').then((page) => page.EmpleadosPage),
    canActivate: [authGuard, roleGuard],
    data: { role: UserRole.ADMIN },
  },
  {
    path: 'empleados/listaempleados',
    loadComponent: () =>
      import('./features/admin/pages/empleados.page').then((page) => page.EmpleadosPage),
    canActivate: [authGuard, roleGuard],
    data: { role: UserRole.ADMIN },
  },
  {
    path: 'client/dashboard',
    loadComponent: () =>
      import('./features/client/pages/client-dashboard.page').then(
        (page) => page.ClientDashboardPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { title: 'Panel de Cliente', section: 'client', role: UserRole.CLIENT },
  },
  {
    path: 'client/profile',
    loadComponent: () =>
      import('./shared/components/profile/profile.page').then((page) => page.ProfilePage),
    canActivate: [authGuard, roleGuard],
    data: { role: UserRole.CLIENT },
  },
  { path: '**', redirectTo: '' },
];
