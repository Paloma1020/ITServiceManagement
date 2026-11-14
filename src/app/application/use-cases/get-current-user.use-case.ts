import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthRepository } from '../../domain/repositories/auth.repository';
import { UserProfile } from '../../domain/entities/user-profile';
import { SessionService } from '../../core/auth/services/session.service';

@Injectable({ providedIn: 'root' })
export class GetCurrentUserUseCase {
  private readonly repository = inject(AuthRepository);
  private readonly session = inject(SessionService);

  execute(): Observable<UserProfile> {
    return this.repository.getCurrentUser().pipe(
      tap((profile) => this.session.setProfile(profile)),
    );
  }
}
