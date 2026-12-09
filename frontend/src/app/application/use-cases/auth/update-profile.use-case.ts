import type { Observable } from 'rxjs';
import type { ActualizarPerfil } from '../../../domain/models/actualizar-perfil.model';
import type { AuthRepository } from '../../../domain/repositories/auth.repository';

export class UpdateProfileUseCase {
  constructor(private readonly repository: AuthRepository) {}

  execute(data: ActualizarPerfil): Observable<void> {
    return this.repository.updateProfile(data);
  }
}
