/**
 * Página de inicio de sesión (/login).
 * Autentica credenciales contra la API, guarda token/usuario en SesionService y redirige.
 */
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { SesionService } from '../../../core/services/sesion.service';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private api = inject(ApiService);
  private sesion = inject(SesionService);
  private router = inject(Router);
  correo = '';
  password = '';
  error = signal('');

  enviar() {
    this.error.set('');
    this.api.login(this.correo, this.password).subscribe({
      next: (r) => {
        this.sesion.iniciar(r.token, r.usuario);
        this.router.navigate(['/publicaciones']);
      },
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }
}
