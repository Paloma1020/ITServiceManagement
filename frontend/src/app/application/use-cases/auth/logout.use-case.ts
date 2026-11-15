import type { Observable } from 'rxjs';
import type { AuthRepository } from '../../../domain/repositories/auth.repository';

export class LogoutUseCase {
  constructor(private readonly repository: AuthRepository) {}

  execute(): Observable<void> {
    return this.repository.logout();
  }
}
