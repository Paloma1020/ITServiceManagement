import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AccessTokenPort } from '../../../src/app/application/ports/access-token.port';
import { SessionStatePort } from '../../../src/app/application/ports/session-state.port';
import { SessionService } from '../../../src/app/core/auth/services/session.service';
import { UserRole } from '../../../src/app/domain/enums/user-role';
import { authInterceptor } from '../../../src/app/infrastructure/http/auth.interceptor';
import { TokenService } from '../../../src/app/infrastructure/security/token.service';
import { API_CONFIG } from '../../../src/app/infrastructure/http/api.config';

describe('authInterceptor', () => {
  const navigateByUrl = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { navigateByUrl } },
        { provide: AccessTokenPort, useExisting: TokenService },
        { provide: SessionStatePort, useExisting: SessionService },
        { provide: API_CONFIG, useValue: { baseUrl: 'https://api.example.test/v1' } },
      ],
    });
  });

  it('adds the bearer token to outgoing requests', () => {
    TestBed.inject(TokenService).set('jwt-value');
    let outgoing: HttpRequest<unknown> | undefined;
    TestBed.runInInjectionContext(() =>
      authInterceptor(new HttpRequest('GET', 'https://api.example.test/v1/resource'), (request) => {
        outgoing = request;
        return throwError(() => new Error('stop'));
      }),
    ).subscribe({ error: () => undefined });

    expect(outgoing?.headers.get('Authorization')).toBe('Bearer jwt-value');
  });

  it('does not attach the bearer token to requests outside the configured API', () => {
    TestBed.inject(TokenService).set('jwt-value');
    let outgoing: HttpRequest<unknown> | undefined;
    TestBed.runInInjectionContext(() =>
      authInterceptor(new HttpRequest('GET', 'https://other.example.test/resource'), (request) => {
        outgoing = request;
        return throwError(() => new Error('stop'));
      }),
    ).subscribe({ error: () => undefined });

    expect(outgoing?.headers.has('Authorization')).toBe(false);
  });

  it('clears token and session and redirects after a 401', () => {
    TestBed.inject(TokenService).set('jwt-value');
    TestBed.inject(SessionService).setRole(UserRole.ADMIN);
    TestBed.runInInjectionContext(() =>
      authInterceptor(new HttpRequest('GET', 'https://api.example.test/v1/resource'), () =>
        throwError(() => new HttpErrorResponse({ status: 401 })),
      ),
    ).subscribe({ error: () => undefined });

    expect(TestBed.inject(TokenService).get()).toBeNull();
    expect(TestBed.inject(SessionService).role()).toBeNull();
    expect(navigateByUrl).toHaveBeenCalledWith('/login');
  });
});
