import type { Observable } from 'rxjs';
import type { AuthRepository } from '../../../domain/repositories/auth.repository';
import type { RegistrationData } from '../../../domain/models/auth.models';

export class RegisterUseCase {
  constructor(private readonly repository: AuthRepository) {}

  execute(data: RegistrationData): Observable<void> {
    return this.repository.register(data);
  }
}
