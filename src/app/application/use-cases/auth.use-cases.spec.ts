import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthRepository } from '../../domain/repositories/auth.repository';
import { UserRole } from '../../domain/enums/user-role';
import { SessionService } from '../../core/auth/services/session.service';
import { LoginUseCase } from './login.use-case';
import { LogoutUseCase } from './logout.use-case';
import { RegisterUseCase } from './register.use-case';
import { GetCurrentUserUseCase } from './get-current-user.use-case';

describe('Authentication use cases', () => {
  const repository = {
    login: vi.fn(() => of({ token: 'jwt', role: UserRole.ADMIN })),
    register: vi.fn(() => of(undefined)),
    logout: vi.fn(() => of(undefined)),
    getCurrentUser: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: AuthRepository, useValue: repository }],
    });
  });

  it('delegates login credentials to the repository', () => {
    const credentials = { email: 'ana@example.com', password: 'private' };
    expect(TestBed.inject(LoginUseCase).execute(credentials)).toBeDefined();
    expect(repository.login).toHaveBeenCalledWith(credentials);
  });

  it('delegates registration data to the repository', () => {
    const registration = {
      email: 'ana@example.com',
      password: 'private',
      nombre: 'Ana',
      apellidos: 'Pérez',
      direccion: 'Calle 1',
      fechaNacimiento: '1990-01-01',
      telefono: '600000000',
    };
    expect(TestBed.inject(RegisterUseCase).execute(registration)).toBeDefined();
    expect(repository.register).toHaveBeenCalledWith(registration);
  });

  it('delegates logout to the repository', () => {
    expect(TestBed.inject(LogoutUseCase).execute()).toBeDefined();
    expect(repository.logout).toHaveBeenCalledOnce();
  });

  it('loads the current-user profile and saves it to the session', () => {
    const profile = {
      email: 'ana@example.com',
      role: UserRole.ADMIN,
      nombre: 'Ana',
      apellidos: 'Pérez',
      telefono: '600000000',
    };
    repository.getCurrentUser.mockReturnValue(of(profile));

    TestBed.inject(GetCurrentUserUseCase).execute().subscribe();

    expect(repository.getCurrentUser).toHaveBeenCalledOnce();
    expect(TestBed.inject(SessionService).profile()).toEqual(profile);
  });
});
