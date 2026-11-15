import { Injectable, signal } from '@angular/core';
import { SessionStatePort } from '../../../application/ports/session-state.port';
import { UserProfile } from '../../../domain/entities/user-profile';
import { UserRole } from '../../../domain/enums/user-role';

@Injectable({ providedIn: 'root' })
export class SessionService extends SessionStatePort {
  private readonly current = signal<UserProfile | null>(null);
  private readonly currentRole = signal<UserRole | null>(null);
  readonly profile = this.current.asReadonly();
  readonly role = this.currentRole.asReadonly();

  override setProfile(profile: UserProfile): void {
    this.current.set(profile);
    this.currentRole.set(profile.role);
  }

  override setRole(role: UserRole): void {
    this.currentRole.set(role);
  }

  override clear(): void {
    this.current.set(null);
    this.currentRole.set(null);
  }
}
