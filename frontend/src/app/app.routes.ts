/**
 * Definición de rutas de navegación de la aplicación con carga diferida (loadComponent).
 * Protege las vistas privadas con soloLogueados y la administración con soloAdmin.
 */
import { Routes } from '@angular/router';
import { soloLogueados } from './core/guards/auth.guard';
import { soloAdmin } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'publicaciones', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./features/auth/registro/registro.component').then((m) => m.RegistroComponent),
  },
  {
    path: 'publicaciones',
    loadComponent: () =>
      import('./features/publicaciones/lista/publicaciones-lista.component').then(
        (m) => m.PublicacionesListaComponent
      ),
  },
  {
    path: 'publicaciones/nueva',
    canActivate: [soloLogueados],
    loadComponent: () =>
      import('./features/publicaciones/formulario/publicacion-nueva.component').then(
        (m) => m.PublicacionNuevaComponent
      ),
  },
  {
    path: 'publicaciones/:id/editar',
    canActivate: [soloLogueados],
    loadComponent: () =>
      import('./features/publicaciones/formulario/publicacion-nueva.component').then(
        (m) => m.PublicacionNuevaComponent
      ),
  },
  {
    path: 'mis-publicaciones',
    canActivate: [soloLogueados],
    loadComponent: () =>
      import('./features/publicaciones/mis-publicaciones/mis-publicaciones.component').then(
        (m) => m.MisPublicacionesComponent
      ),
  },
  {
    path: 'mis-solicitudes',
    canActivate: [soloLogueados],
    loadComponent: () =>
      import('./features/solicitudes/mis-solicitudes/mis-solicitudes.component').then(
        (m) => m.MisSolicitudesComponent
      ),
  },
  {
    path: 'mis-entregas',
    canActivate: [soloLogueados],
    loadComponent: () =>
      import('./features/entregas/mis-entregas/mis-entregas.component').then(
        (m) => m.MisEntregasComponent
      ),
  },
  {
    path: 'admin/usuarios',
    canActivate: [soloLogueados, soloAdmin],
    loadComponent: () =>
      import('./features/admin/usuarios/admin-usuarios.component').then(
        (m) => m.AdminUsuariosComponent
      ),
  },
  { path: '**', redirectTo: 'publicaciones' },
];
