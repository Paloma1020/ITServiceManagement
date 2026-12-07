import { firstValueFrom, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../../../src/app/domain/enums/user-role';
import { GetCurrentUserUseCase } from '../../../../src/app/application/use-cases/auth/get-current-user.use-case';
import { LoginUseCase } from '../../../../src/app/application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../../../../src/app/application/use-cases/auth/logout.use-case';
import { RegisterUseCase } from '../../../../src/app/application/use-cases/auth/register.use-case';

describe('Authentication use cases', () => {
  const repository = {
    login: vi.fn(() => of({ token: 'jwt', role: UserRole.ADMIN })),
    register: vi.fn(() => of(undefined)),
    logout: vi.fn(() => of(undefined)),
    getCurrentUser: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('delegates login credentials and returns the repository result', async () => {
    const credentials = { email: 'ana@example.com', password: 'private' };
    await expect(
      firstValueFrom(new LoginUseCase(repository).execute(credentials)),
    ).resolves.toEqual({ token: 'jwt', role: UserRole.ADMIN });
    expect(repository.login).toHaveBeenCalledWith(credentials);
  });

  it('delegates registration data and returns the repository result', async () => {
    const registration = {
      email: 'ana@example.com',
      password: 'private',
      nombre: 'Ana',
      apellidos: 'Pérez',
      direccion: 'Calle 1',
      fechaNacimiento: '1990-01-01',
      telefono: '600000000',
    };
    await expect(
      firstValueFrom(new RegisterUseCase(repository).execute(registration)),
    ).resolves.toBeUndefined();
    expect(repository.register).toHaveBeenCalledWith(registration);
  });

  it('delegates logout and returns the repository result', async () => {
    await expect(firstValueFrom(new LogoutUseCase(repository).execute())).resolves.toBeUndefined();
    expect(repository.logout).toHaveBeenCalledOnce();
  });

  it('returns the current-user profile without mutating presentation session state', async () => {
    const profile = {
      email: 'ana@example.com',
      role: UserRole.ADMIN,
      nombre: 'Ana',
      apellidos: 'Pérez',
      telefono: '600000000',
    };
    repository.getCurrentUser.mockReturnValue(of(profile));

    await expect(
      firstValueFrom(new GetCurrentUserUseCase(repository).execute()),
    ).resolves.toEqual(profile);

    expect(repository.getCurrentUser).toHaveBeenCalledOnce();
  });
});
