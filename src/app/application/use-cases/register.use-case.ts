import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '../../domain/repositories/auth.repository';
import { RegistrationData } from '../../domain/models/auth.models';

@Injectable({ providedIn: 'root' })
export class RegisterUseCase {
  private readonly repository = inject(AuthRepository);

  execute(data: RegistrationData): Observable<void> {
    return this.repository.register(data);
  }
}
