import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AccessTokenPort } from '../../../../src/app/application/ports/access-token.port';
import { LoginUseCase } from '../../../../src/app/application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../../../../src/app/application/use-cases/auth/logout.use-case';
import { RegisterUseCase } from '../../../../src/app/application/use-cases/auth/register.use-case';
import { UserRole } from '../../../../src/app/domain/enums/user-role';
import { SessionService } from '../../../../src/app/core/auth/services/session.service';
import { TokenService } from '../../../../src/app/infrastructure/security/token.service';
import { AuthService } from '../../../../src/app/core/auth/services/auth.service';

describe('AuthService', () => {
  const profile = {
    email: 'ana@example.com',
    role: UserRole.CLIENT,
    nombre: 'Ana',
    apellidos: 'Pérez',
    telefono: '600000000',
  };
  const login = { execute: vi.fn(() => of({ token: 'jwt', role: UserRole.CLIENT })) };
  const register = { execute: vi.fn(() => of(undefined)) };
  const logout = { execute: vi.fn(() => of(undefined)) };

  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.removeItem('bitcare.access-token');
    sessionStorage.removeItem('bitcare.session-role');
    TestBed.configureTestingModule({
      providers: [
        { provide: AccessTokenPort, useExisting: TokenService },
        { provide: LoginUseCase, useValue: login },
        { provide: RegisterUseCase, useValue: register },
        { provide: LogoutUseCase, useValue: logout },
      ],
    });
  });

  it('stores the returned token and role without requiring a profile endpoint', async () => {
    const auth = TestBed.inject(AuthService);
    await auth.login({ email: 'ana@example.com', password: 'private' });
    expect(TestBed.inject(TokenService).get()).toBe('jwt');
    expect(TestBed.inject(SessionService).role()).toBe(UserRole.CLIENT);
    expect(login.execute).toHaveBeenCalledOnce();
    expect(TestBed.inject(SessionService).profile()).toBeNull();

    expect(new TokenService().get()).toBe('jwt');
    expect(new SessionService().role()).toBe(UserRole.CLIENT);
  });

  it('clears a previous session if a new login attempt fails', async () => {
    const token = TestBed.inject(TokenService);
    token.set('previous-jwt');
    TestBed.inject(SessionService).setProfile(profile);
    login.execute.mockReturnValueOnce(throwError(() => new Error('invalid credentials')));

    await expect(
      TestBed.inject(AuthService).login({ email: 'ana@example.com', password: 'wrong' }),
    ).rejects.toThrow('invalid credentials');

    expect(token.get()).toBeNull();
    expect(TestBed.inject(SessionService).profile()).toBeNull();
    expect(TestBed.inject(SessionService).role()).toBeNull();
  });

  it('clears local session after logout', async () => {
    const token = TestBed.inject(TokenService);
    token.set('jwt');
    TestBed.inject(SessionService).setProfile(profile);
    await TestBed.inject(AuthService).logout();
    expect(token.get()).toBeNull();
    expect(TestBed.inject(SessionService).profile()).toBeNull();
    expect(TestBed.inject(SessionService).role()).toBeNull();
    expect(sessionStorage.getItem('bitcare.access-token')).toBeNull();
    expect(sessionStorage.getItem('bitcare.session-role')).toBeNull();
  });
});
