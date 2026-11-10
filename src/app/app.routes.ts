import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/auth.guards';
import { UserRole } from './domain/user-role';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.page').then((page) => page.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.page').then((page) => page.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register.page').then((page) => page.RegisterPage),
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./features/admin/admin-dashboard.page').then((page) => page.AdminDashboardPage),
    canActivate: [authGuard, roleGuard],
    data: { title: 'Panel de Administración', section: 'admin', role: UserRole.ADMIN },
  },
  {
    path: 'employee/dashboard',
    loadComponent: () => import('./features/employee/employee-dashboard.page').then((page) => page.EmployeeDashboardPage),
    canActivate: [authGuard, roleGuard],
    data: { title: 'Panel de Empleado', section: 'employee', role: UserRole.EMPLOYEE },
  },
  {
    path: 'client/dashboard',
    loadComponent: () => import('./features/client/client-dashboard.page').then((page) => page.ClientDashboardPage),
    canActivate: [authGuard, roleGuard],
    data: { title: 'Panel de Cliente', section: 'client', role: UserRole.CLIENT },
  },
  { path: '**', redirectTo: '' },
];
