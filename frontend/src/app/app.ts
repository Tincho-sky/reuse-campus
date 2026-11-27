/**
 * Componente raíz (App) que envuelve toda la aplicación.
 * Conecta SesionService con la barra de navegación y gestiona salir() para cerrar sesión.
 */
import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { SesionService } from './core/services/sesion.service';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
  sesion = inject(SesionService);
  private router = inject(Router);

  salir() {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
