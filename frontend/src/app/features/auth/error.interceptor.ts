import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const message = typeof error.error?.error === 'string'
        ? error.error.error
        : error.status === 0
          ? 'Could not connect to the server.'
          : 'The request could not be completed.';
      auth.setErrorMessage(message);

      const isLoginRequest = request.url.endsWith('/auth/login');
      const isRegisterRequest = request.url.endsWith('/auth/register');
      if (error.status === 401 && !isLoginRequest && !isRegisterRequest) {
        auth.logout();
        void router.navigateByUrl('/login');
        auth.setErrorMessage('Your session has expired. Please log in again.');
      }

      return throwError(() => error);
    })
  );
};