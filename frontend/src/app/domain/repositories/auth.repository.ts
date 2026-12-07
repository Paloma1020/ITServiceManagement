import { Observable } from 'rxjs';
import { LoginCredentials, LoginResult, RegistrationData } from '../models/auth.models';
import { UserProfile } from '../entities/user-profile';
import { CambiarPassword } from '../models/cambiar-password.model';

export abstract class AuthRepository {
  abstract login(credentials: LoginCredentials): Observable<LoginResult>;
  abstract register(data: RegistrationData): Observable<void>;
  abstract logout(): Observable<void>;
  abstract getCurrentUser(): Observable<UserProfile>;
  abstract changePassword(id: number, data: CambiarPassword): Observable<void>;
}
