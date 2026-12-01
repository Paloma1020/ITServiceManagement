import type { Observable } from 'rxjs';
import type { CambiarPassword } from '../../../domain/models/cambiar-password.model';
import type { AuthRepository } from '../../../domain/repositories/auth.repository';

export class ChangePasswordUseCase {
  constructor(private readonly repository: AuthRepository) {}
  execute(id: number, data: CambiarPassword): Observable<void> {
    return this.repository.changePassword(id, data);
  }
}
