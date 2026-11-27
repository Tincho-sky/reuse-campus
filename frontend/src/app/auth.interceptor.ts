/**
 * Interceptor HTTP funcional de autenticación.
 * Adjunta el header "Authorization: Bearer <token>" en cada petición y cierra
 * la sesión automáticamente redirigiendo a /login si el servidor devuelve 401.
 */
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SesionService } from './sesion.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const token = sesion.token;
  console.log('INTERCEPTOR - token:', token);
  const peticion = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      // Sesión vencida: volver al login (el propio login no cuenta)
      if (err.status === 401 && token && !req.url.includes('/login')) {
        sesion.cerrar();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};