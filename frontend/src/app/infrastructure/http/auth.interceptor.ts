import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AccessTokenPort } from '../../application/ports/access-token.port';
import { SessionStatePort } from '../../application/ports/session-state.port';
import { API_CONFIG } from './api.config';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const tokenService = inject(AccessTokenPort);
  const token = tokenService.get();
  const apiBaseUrl = inject(API_CONFIG).baseUrl;
  const session = inject(SessionStatePort);
  const router = inject(Router);
  const outgoing =
    token && isApiRequest(request.url, apiBaseUrl)
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        tokenService.clear();
        session.clear();
        void router.navigateByUrl('/login');
      } else if (error instanceof HttpErrorResponse && error.status === 403) {
        void router.navigateByUrl('/');
      }
      return throwError(() => error);
    }),
  );
};

function isApiRequest(requestUrl: string, apiBaseUrl: string): boolean {
  if (apiBaseUrl.includes('[')) return false;
  const apiUrl = new URL(apiBaseUrl);
  const targetUrl = new URL(requestUrl, apiUrl);
  const basePath = apiUrl.pathname.replace(/\/$/, '');
  return (
    targetUrl.origin === apiUrl.origin &&
    (targetUrl.pathname === basePath || targetUrl.pathname.startsWith(`${basePath}/`))
  );
}
