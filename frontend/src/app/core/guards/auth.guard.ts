/**
 * Guard funcional que exige sesión iniciada; en caso contrario redirige a /login.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

export const soloLogueados: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.estaLogueado() ? true : router.createUrlTree(['/login']);
};
