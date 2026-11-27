/**
 * Definición de rutas de navegación de la aplicación.
 * Protege las vistas privadas con soloLogueados y la administración con soloAdmin.
 */
import { Routes } from '@angular/router';
import { soloAdmin, soloLogueados } from './guards';
import { LoginComponent } from './paginas/login.component';
import { RegistroComponent } from './paginas/registro.component';
import { PublicacionesListaComponent } from './paginas/publicaciones-lista.component';
import { PublicacionNuevaComponent } from './paginas/publicacion-nueva.component';
import { MisPublicacionesComponent } from './paginas/mis-publicaciones.component';
import { MisSolicitudesComponent } from './paginas/mis-solicitudes.component';
import { MisEntregasComponent } from './paginas/mis-entregas.component';
import { AdminUsuariosComponent } from './paginas/admin-usuarios.component';

export const routes: Routes = [
  { path: '', redirectTo: 'publicaciones', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'publicaciones', component: PublicacionesListaComponent },
  { path: 'publicaciones/nueva', component: PublicacionNuevaComponent, canActivate: [soloLogueados] },
  { path: 'publicaciones/:id/editar', component: PublicacionNuevaComponent, canActivate: [soloLogueados] },
  { path: 'mis-publicaciones', component: MisPublicacionesComponent, canActivate: [soloLogueados] },
  { path: 'mis-solicitudes', component: MisSolicitudesComponent, canActivate: [soloLogueados] },
  { path: 'mis-entregas', component: MisEntregasComponent, canActivate: [soloLogueados] },
  { path: 'admin/usuarios', component: AdminUsuariosComponent, canActivate: [soloLogueados, soloAdmin] },
  { path: '**', redirectTo: 'publicaciones' }
];