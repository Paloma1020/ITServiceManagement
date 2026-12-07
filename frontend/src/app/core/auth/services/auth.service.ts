import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AccessTokenPort } from '../../../application/ports/access-token.port';
import { LoginUseCase } from '../../../application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../../../application/use-cases/auth/logout.use-case';
import { LoginCredentials, RegistrationData } from '../../../domain/models/auth.models';
import { RegisterUseCase } from '../../../application/use-cases/auth/register.use-case';
import { SessionService } from './session.service';
import { GetCurrentUserUseCase } from '../../../application/use-cases/auth/get-current-user.use-case';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly loginUseCase = inject(LoginUseCase);
  private readonly registerUseCase = inject(RegisterUseCase);
  private readonly logoutUseCase = inject(LogoutUseCase);
  private readonly token = inject(AccessTokenPort);
  private readonly session = inject(SessionService);
  private readonly getCurrentUser = inject(GetCurrentUserUseCase);

  async login(credentials: LoginCredentials): Promise<void> {
    this.clearLocalSession();
    const result = await firstValueFrom(this.loginUseCase.execute(credentials));
    this.token.set(result.token);
    this.session.setRole(result.role);
    try {
      const profile = await firstValueFrom(this.getCurrentUser.execute());
      this.session.setProfile(profile);
    } catch {
      // The role is sufficient to finish login if the profile endpoint is unavailable.
    }
  }

  register(data: RegistrationData) {
    return this.registerUseCase.execute(data);
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.logoutUseCase.execute());
    } finally {
      this.clearLocalSession();
    }
  }

  clearLocalSession(): void {
    this.token.clear();
    this.session.clear();
  }
}
