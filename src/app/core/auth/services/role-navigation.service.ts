import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UserRole } from '../../../domain/enums/user-role';

@Injectable({ providedIn: 'root' })
export class RoleNavigationService {
  private readonly router = inject(Router);

  dashboardUrl(role: UserRole): string {
    switch (role) {
      case UserRole.ADMIN:
        return '/admin/dashboard';
      case UserRole.EMPLOYEE:
        return '/employee/dashboard';
      case UserRole.CLIENT:
        return '/client/dashboard';
      default:
        throw new Error(`No existe una ruta para el rol: ${role}`);
    }
  }

  navigateForRole(role: UserRole): Promise<boolean> {
    return this.router.navigateByUrl(this.dashboardUrl(role));
  }
}
