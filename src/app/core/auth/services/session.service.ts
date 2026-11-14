import { Injectable, signal } from '@angular/core';
import { UserProfile } from '../../../domain/entities/user-profile';
import { UserRole } from '../../../domain/enums/user-role';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly current = signal<UserProfile | null>(null);
  private readonly currentRole = signal<UserRole | null>(null);
  readonly profile = this.current.asReadonly();
  readonly role = this.currentRole.asReadonly();

  setProfile(profile: UserProfile): void {
    this.current.set(profile);
    this.currentRole.set(profile.role);
  }

  setRole(role: UserRole): void {
    this.currentRole.set(role);
  }

  clear(): void {
    this.current.set(null);
    this.currentRole.set(null);
  }
}
