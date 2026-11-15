import { UserProfile } from '../../domain/entities/user-profile';
import { UserRole } from '../../domain/enums/user-role';

export abstract class SessionStatePort {
  abstract setProfile(profile: UserProfile): void;
  abstract setRole(role: UserRole): void;
  abstract clear(): void;
}
