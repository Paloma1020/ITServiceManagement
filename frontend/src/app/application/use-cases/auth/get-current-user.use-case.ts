import type { Observable } from 'rxjs';
import type { UserProfile } from '../../../domain/entities/user-profile';
import type { AuthRepository } from '../../../domain/repositories/auth.repository';

export class GetCurrentUserUseCase {
  constructor(private readonly repository: AuthRepository) {}

  execute(): Observable<UserProfile> {
    return this.repository.getCurrentUser();
  }
}
