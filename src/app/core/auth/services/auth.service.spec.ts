import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { LoginUseCase } from '../../../application/use-cases/login.use-case';
import { LogoutUseCase } from '../../../application/use-cases/logout.use-case';
import { RegisterUseCase } from '../../../application/use-cases/register.use-case';
import { UserRole } from '../../../domain/enums/user-role';
import { SessionService } from './session.service';
import { TokenService } from './token.service';
import { AuthService } from './auth.service';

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
    TestBed.configureTestingModule({
      providers: [
        { provide: LoginUseCase, useValue: login },
        { provide: RegisterUseCase, useValue: register },
        { provide: LogoutUseCase, useValue: logout },
      ],
    });
  });

  it('stores the returned token and role without requiring a profile endpoint', async () => {
    const auth = TestBed.inject(AuthService);
    await auth.login({ email: 'ana@example.com', password: 'private' });
    expect(TestBed.inject(TokenService).token()).toBe('jwt');
    expect(TestBed.inject(SessionService).role()).toBe(UserRole.CLIENT);
    expect(login.execute).toHaveBeenCalledOnce();
    expect(TestBed.inject(SessionService).profile()).toBeNull();
  });

  it('clears a previous session if a new login attempt fails', async () => {
    const token = TestBed.inject(TokenService);
    token.set('previous-jwt');
    TestBed.inject(SessionService).setProfile(profile);
    login.execute.mockReturnValueOnce(throwError(() => new Error('invalid credentials')));

    await expect(
      TestBed.inject(AuthService).login({ email: 'ana@example.com', password: 'wrong' }),
    ).rejects.toThrow('invalid credentials');

    expect(token.token()).toBeNull();
    expect(TestBed.inject(SessionService).profile()).toBeNull();
    expect(TestBed.inject(SessionService).role()).toBeNull();
  });

  it('clears local session after logout', async () => {
    const token = TestBed.inject(TokenService);
    token.set('jwt');
    TestBed.inject(SessionService).setProfile(profile);
    await TestBed.inject(AuthService).logout();
    expect(token.token()).toBeNull();
    expect(TestBed.inject(SessionService).profile()).toBeNull();
    expect(TestBed.inject(SessionService).role()).toBeNull();
  });
});
