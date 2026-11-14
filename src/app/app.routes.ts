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
    path: 'ordenes-trabajo/:numeroOrden',
    loadComponent: () =>
      import('./shared/components/ordenes-trabajo/ordenes-trabajo.page').then(
        (page) => page.OrdenesTrabajoPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'ordenes-trabajo',
    loadComponent: () =>
      import('./shared/components/ordenes-trabajo/ordenes-trabajo.page').then(
        (page) => page.OrdenesTrabajoPage,
      ),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'clientes/listaclientes/:numeroCliente',
    loadComponent: () =>
      import('./shared/components/clientes/clientes.page').then((page) => page.ClientesPage),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'clientes/listaclientes',
    loadComponent: () =>
      import('./shared/components/clientes/clientes.page').then((page) => page.ClientesPage),
    canActivate: [authGuard, roleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
  },
  {
    path: 'empleados/listaempleados/:numeroEmpleado',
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
