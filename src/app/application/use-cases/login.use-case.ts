import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '../../domain/auth.repository';
import { LoginCredentials, LoginResult } from '../../domain/auth.models';

@Injectable({ providedIn: 'root' })
export class LoginUseCase {
  private readonly repository = inject(AuthRepository);

  execute(credentials: LoginCredentials): Observable<LoginResult> {
    return this.repository.login(credentials);
  }
}
