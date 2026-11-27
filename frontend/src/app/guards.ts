/**
 * Guards funcionales de protección de rutas en Angular.
 * soloLogueados exige sesión activa; soloAdmin restringe el acceso al rol ADMINISTRADOR.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

export const soloLogueados: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.estaLogueado() ? true : router.createUrlTree(['/login']);
};

export const soloAdmin: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.esAdmin() ? true : router.createUrlTree(['/publicaciones']);
};