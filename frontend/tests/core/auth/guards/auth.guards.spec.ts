import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AccessTokenPort } from '../../../../src/app/application/ports/access-token.port';
import { UserRole } from '../../../../src/app/domain/enums/user-role';
import { authGuard, roleGuard } from '../../../../src/app/core/auth/guards/auth.guards';
import { SessionService } from '../../../../src/app/core/auth/services/session.service';
import { TokenService } from '../../../../src/app/infrastructure/security/token.service';

describe('authentication guards', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { parseUrl: (url: string) => ({ url }) } },
        { provide: AccessTokenPort, useExisting: TokenService },
      ],
    });
  });

  it('redirects unauthenticated users to login', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result).toEqual({ url: '/login' });
  });

  it('redirects to login when a token has no role in the current session', () => {
    TestBed.inject(TokenService).set('jwt');
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result).toEqual({ url: '/login' });
  });

  it('allows an authenticated user with a role to access protected routes without a profile', () => {
    TestBed.inject(TokenService).set('jwt');
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
    const authResult = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(authResult).toBe(true);

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { role: UserRole.ADMIN } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(result).toBe(true);
  });

  it('denies access when the session role does not match the route', () => {
    TestBed.inject(SessionService).setRole(UserRole.CLIENT);
    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { role: UserRole.ADMIN } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(result).toEqual({ url: '/' });
  });

  it('denies employees on administrator-only routes', () => {
    TestBed.inject(SessionService).setRole(UserRole.EMPLOYEE);
    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { role: UserRole.ADMIN } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(result).toEqual({ url: '/' });
  });

  it.each([UserRole.ADMIN, UserRole.EMPLOYEE])(
    'allows %s to access routes that list multiple permitted roles',
    (role) => {
      TestBed.inject(SessionService).setRole(role);
      const result = TestBed.runInInjectionContext(() =>
        roleGuard(
          {
            data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
          } as unknown as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
        ),
      );
      expect(result).toBe(true);
    },
  );

  it('denies roles not included in the permitted roles list', () => {
    TestBed.inject(SessionService).setRole(UserRole.CLIENT);
    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        {
          data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] },
        } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(result).toEqual({ url: '/' });
  });
});
