import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';
import { API_CONFIG } from '../../../infrastructure/http/api.config';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(TokenService).token();
  const apiBaseUrl = inject(API_CONFIG).baseUrl;
  const auth = inject(AuthService);
  const router = inject(Router);
  const outgoing = token && isApiRequest(request.url, apiBaseUrl)
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.clearLocalSession();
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
  return targetUrl.origin === apiUrl.origin &&
    (targetUrl.pathname === basePath || targetUrl.pathname.startsWith(`${basePath}/`));
}
