import { Observable } from 'rxjs';
import { LoginCredentials, LoginResult, RegistrationData } from '../models/auth.models';
import { UserProfile } from '../entities/user-profile';
import { CambiarPassword } from '../models/cambiar-password.model';
import { ActualizarPerfil } from '../models/actualizar-perfil.model';

export abstract class AuthRepository {
  abstract login(credentials: LoginCredentials): Observable<LoginResult>;
  abstract register(data: RegistrationData): Observable<void>;
  abstract logout(): Observable<void>;
  abstract getCurrentUser(): Observable<UserProfile>;
  abstract changePassword(data: CambiarPassword): Observable<void>;
  abstract updateProfile(data: ActualizarPerfil): Observable<void>;
}
