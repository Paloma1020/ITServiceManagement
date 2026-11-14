import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '../../domain/repositories/auth.repository';
import { LoginCredentials, LoginResult } from '../../domain/models/auth.models';

@Injectable({ providedIn: 'root' })
export class LoginUseCase {
  private readonly repository = inject(AuthRepository);

  execute(credentials: LoginCredentials): Observable<LoginResult> {
    return this.repository.login(credentials);
  }
}
