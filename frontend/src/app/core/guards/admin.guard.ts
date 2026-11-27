/**
 * Guard funcional que restringe el acceso a usuarios con rol ADMINISTRADOR.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

export const soloAdmin: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.esAdmin() ? true : router.createUrlTree(['/publicaciones']);
};
