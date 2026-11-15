import type { Observable } from 'rxjs';
import type { AuthRepository } from '../../../domain/repositories/auth.repository';
import type { LoginCredentials, LoginResult } from '../../../domain/models/auth.models';

export class LoginUseCase {
  constructor(private readonly repository: AuthRepository) {}

  execute(credentials: LoginCredentials): Observable<LoginResult> {
    return this.repository.login(credentials);
  }
}
