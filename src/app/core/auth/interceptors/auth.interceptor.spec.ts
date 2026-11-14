import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';
import { TokenService } from '../services/token.service';
import { API_CONFIG } from '../../../infrastructure/http/api.config';

describe('authInterceptor', () => {
  const clearLocalSession = vi.fn();
  const navigateByUrl = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { clearLocalSession } },
        { provide: Router, useValue: { navigateByUrl } },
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

  it('clears local session and redirects after a 401', () => {
    TestBed.runInInjectionContext(() =>
      authInterceptor(new HttpRequest('GET', 'https://api.example.test/v1/resource'), () =>
        throwError(() => new HttpErrorResponse({ status: 401 })),
      ),
    ).subscribe({ error: () => undefined });

    expect(clearLocalSession).toHaveBeenCalledOnce();
    expect(navigateByUrl).toHaveBeenCalledWith('/login');
  });
});
