import { Injectable, signal } from '@angular/core';
import { SessionStatePort } from '../../../application/ports/session-state.port';
import { UserProfile } from '../../../domain/entities/user-profile';
import { UserRole } from '../../../domain/enums/user-role';

const ROLE_STORAGE_KEY = 'bitcare.session-role';

@Injectable({ providedIn: 'root' })
export class SessionService extends SessionStatePort {
  private readonly current = signal<UserProfile | null>(null);
  private readonly currentRole = signal<UserRole | null>(this.readStoredRole());
  readonly profile = this.current.asReadonly();
  readonly role = this.currentRole.asReadonly();

  override setProfile(profile: UserProfile): void {
    this.storage()?.setItem(ROLE_STORAGE_KEY, profile.role);
    this.current.set(profile);
    this.currentRole.set(profile.role);
  }

  override setRole(role: UserRole): void {
    this.storage()?.setItem(ROLE_STORAGE_KEY, role);
    this.currentRole.set(role);
  }

  override clear(): void {
    this.current.set(null);
    try {
      this.storage()?.removeItem(ROLE_STORAGE_KEY);
    } finally {
      this.currentRole.set(null);
    }
  }

  private readStoredRole(): UserRole | null {
    const role = this.storage()?.getItem(ROLE_STORAGE_KEY) ?? null;
    if (role === UserRole.ADMIN || role === UserRole.EMPLOYEE || role === UserRole.CLIENT) {
      return role;
    }
    if (role !== null) this.storage()?.removeItem(ROLE_STORAGE_KEY);
    return null;
  }

  private storage(): Storage | null {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  }
}
