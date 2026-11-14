import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LoginUseCase } from '../../../application/use-cases/login.use-case';
import { LogoutUseCase } from '../../../application/use-cases/logout.use-case';
import { LoginCredentials, RegistrationData } from '../../../domain/models/auth.models';
import { RegisterUseCase } from '../../../application/use-cases/register.use-case';
import { SessionService } from './session.service';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly loginUseCase = inject(LoginUseCase);
  private readonly registerUseCase = inject(RegisterUseCase);
  private readonly logoutUseCase = inject(LogoutUseCase);
  private readonly token = inject(TokenService);
  private readonly session = inject(SessionService);

  async login(credentials: LoginCredentials): Promise<void> {
    this.clearLocalSession();
    const result = await firstValueFrom(this.loginUseCase.execute(credentials));
    this.token.set(result.token);
    this.session.setRole(result.role);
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
