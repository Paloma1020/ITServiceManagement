import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccessTokenPort } from '../../../application/ports/access-token.port';
import { SessionService } from '../services/session.service';
import { UserRole } from '../../../domain/enums/user-role';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = inject(AccessTokenPort).get();
  const role = inject(SessionService).role();
  return token && role ? true : router.parseUrl('/login');
};

export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const expectedRole = route.data['role'] as UserRole | undefined;
  const allowedRoles = route.data['roles'];
  const role = inject(SessionService).role();
  if (
    role &&
    (role === expectedRole ||
      (Array.isArray(allowedRoles) && allowedRoles.some((allowedRole) => allowedRole === role)))
  ) {
    return true;
  }
  return router.parseUrl('/');
};
