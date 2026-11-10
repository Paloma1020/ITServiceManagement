import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from './session.service';
import { TokenService } from './token.service';
import { UserRole } from '../../domain/user-role';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = inject(TokenService).token();
  const role = inject(SessionService).role();
  return token && role ? true : router.parseUrl('/login');
};

export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const expectedRole = route.data['role'] as UserRole | undefined;
  const role = inject(SessionService).role();
  if (role && expectedRole && role === expectedRole) return true;
  return router.parseUrl('/');
};
