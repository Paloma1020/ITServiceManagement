import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { AuthRepository } from '../../domain/repositories/auth.repository';
import { LoginCredentials, LoginResult, RegistrationData } from '../../domain/models/auth.models';
import { UserProfile } from '../../domain/entities/user-profile';
import { ApiConfig, API_CONFIG, endpointUrl, isEndpointConfigured } from '../http/api.config';
import { PerfilDto } from '../dto/perfil.dto';
import { mapPerfil, mapRole } from '../mappers/perfil.mapper';
import { CambiarPassword } from '../../domain/models/cambiar-password.model';
import { CambiarPasswordDto } from '../dto/cambiar-password.dto';
import { ActualizarPerfil } from '../../domain/models/actualizar-perfil.model';
import { ActualizarPerfilDto } from '../dto/actualizar-perfil.dto';

export type LoginResponseMapper = (response: unknown) => LoginResult;
export type LoginRequestMapper = (credentials: LoginCredentials) => unknown;
export type RegisterRequestMapper = (data: RegistrationData) => unknown;

interface LoginResponseDto {
  token: string;
  role: string;
}

function isLoginResponseDto(response: unknown): response is LoginResponseDto {
  return (
    typeof response === 'object' &&
    response !== null &&
    'token' in response &&
    typeof response.token === 'string' &&
    response.token.trim().length > 0 &&
    'role' in response &&
    typeof response.role === 'string' &&
    response.role.trim().length > 0
  );
}

export const LOGIN_REQUEST_MAPPER = new InjectionToken<LoginRequestMapper>('LOGIN_REQUEST_MAPPER', {
  providedIn: 'root',
  factory: () => (credentials) => ({
    email: credentials.email,
    password: credentials.password,
  }),
});

export const LOGIN_RESPONSE_MAPPER = new InjectionToken<LoginResponseMapper>(
  'LOGIN_RESPONSE_MAPPER',
  {
    providedIn: 'root',
    factory: () => (response: unknown) => {
      if (isLoginResponseDto(response)) {
        return {
          token: response.token,
          role: mapRole(response.role),
        };
      }

      throw new Error('La respuesta del login debe contener un token y un rol válidos.');
    },
  },
);

export const REGISTER_REQUEST_MAPPER = new InjectionToken<RegisterRequestMapper>(
  'REGISTER_REQUEST_MAPPER',
  {
    providedIn: 'root',
    factory: () => (data) => ({
      email: data.email,
      password: data.password,
      nombre: data.nombre,
      apellidos: data.apellidos,
      direccion: data.direccion,
      fechaNacimiento: data.fechaNacimiento,
      telefono: data.telefono,
      ...(data.telefonoEmpresa?.trim()
        ? { telefonoEmpresa: data.telefonoEmpresa.trim() }
        : {}),
    }),
  },
);

@Injectable({ providedIn: 'root' })
export class AuthHttpRepository extends AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly config = inject<ApiConfig>(API_CONFIG);
  private readonly mapLoginRequest = inject(LOGIN_REQUEST_MAPPER);
  private readonly mapLoginResponse = inject(LOGIN_RESPONSE_MAPPER);
  private readonly mapRegistration = inject(REGISTER_REQUEST_MAPPER);

  override login(credentials: LoginCredentials): Observable<LoginResult> {
    const endpoint = this.config.login;
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP real del endpoint de login.');
    }
    const url = endpointUrl(this.config.baseUrl, endpoint);
    const body = this.mapLoginRequest(credentials);
    if (endpoint.responseKind === 'text') {
      return this.http
        .request(method, url, { body, responseType: 'text' })
        .pipe(map((response) => this.mapLoginResponse(response)));
    }
    if (endpoint.responseKind !== 'json') {
      throw new Error(
        'Configura el formato de respuesta real del endpoint de login (json o text).',
      );
    }
    return this.http
      .request<unknown>(method, url, { body })
      .pipe(map((response) => this.mapLoginResponse(response)));
  }

  override register(data: RegistrationData): Observable<void> {
    const endpoint = this.config.register;
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP real del endpoint de registro.');
    }
    const url = endpointUrl(this.config.baseUrl, endpoint);
    const body = this.mapRegistration(data);
    return this.http
      .request(method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }

  override logout(): Observable<void> {
    if (!isEndpointConfigured(this.config.baseUrl, this.config.logout)) return of(undefined);
    const endpoint = this.config.logout;
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP real del endpoint de logout.');
    }
    const url = endpointUrl(this.config.baseUrl, endpoint);
    return this.http.request<unknown>(method, url, {}).pipe(map(() => undefined));
  }

  override getCurrentUser(): Observable<UserProfile> {
    const endpoint = this.config.currentUser;
    const method = endpoint.method;
    if (!method) {
      throw new Error('Configura el método HTTP real del endpoint de perfil actual.');
    }
    const url = endpointUrl(this.config.baseUrl, endpoint);
    return this.http
      .request<PerfilDto>(method, url, {})
      .pipe(map((profile) => mapPerfil(profile)));
  }

  override changePassword(data: CambiarPassword): Observable<void> {
    if (
      !data.currentPassword?.trim() ||
      !data.newPassword?.trim() ||
      !data.repeatPassword?.trim()
    ) {
      throw new Error('Las contraseñas actual, nueva y repetida son obligatorias.');
    }
    if (
      data.currentPassword.length < 6 ||
      data.newPassword.length < 6 ||
      data.repeatPassword.length < 6
    ) {
      throw new Error('Las contraseñas deben tener mínimo 6 caracteres.');
    }
    if (data.newPassword !== data.repeatPassword) {
      throw new Error('La nueva contraseña y su repetición no coinciden.');
    }
    const endpoint = this.config.changePassword;
    if (!isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error('Configura el endpoint para cambiar la contraseña.');
    }
    if (endpoint.method !== 'PUT' || endpoint.url.includes('{id}')) {
      throw new Error('El cambio de contraseña debe usar PUT y no requerir un ID.');
    }

    const url = endpointUrl(this.config.baseUrl, endpoint);
    const body: CambiarPasswordDto = {
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
      repeatPassword: data.repeatPassword,
    };

    return this.http
      .request(endpoint.method, url, { body, responseType: 'text' })
      .pipe(map(() => undefined));
  }

  override updateProfile(data: ActualizarPerfil): Observable<void> {
    const endpoint = this.config.updateProfile;
    if (!endpoint || !isEndpointConfigured(this.config.baseUrl, endpoint)) {
      throw new Error('Configura el endpoint para actualizar el perfil.');
    }
    if (endpoint.method !== 'PUT' || endpoint.responseKind !== 'text') {
      throw new Error('La actualización del perfil debe usar PUT y respuesta de texto.');
    }

    const body: ActualizarPerfilDto = {
      email: data.email,
      nombre: data.nombre,
      apellidos: data.apellidos,
      telefono: data.telefono,
      departamento: data.departamento,
      especialidad: data.especialidad,
    };
    return this.http
      .request(endpoint.method, endpointUrl(this.config.baseUrl, endpoint), {
        body,
        responseType: 'text',
      })
      .pipe(map(() => undefined));
  }
}
