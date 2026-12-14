import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { API_URL } from './api.config';
import { AuthService } from './auth.service';

/** Adds the JWT to every API call and logs the user out when the token is rejected (401). */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const isApiCall = request.url.startsWith(API_URL);
  const isLogin = request.url.endsWith('/auth/login');
  const token = isApiCall && !isLogin ? auth.token() : null;

  const authorized = token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;

  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && isApiCall && !isLogin) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};
