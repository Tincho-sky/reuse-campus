/**
 * Página de inicio de sesión (/login).
 * Autentica credenciales contra la API, guarda token/usuario en SesionService y redirige.
 */
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../api.service';
import { SesionService } from '../sesion.service';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <h2>Iniciar sesión</h2>
    <form #f="ngForm" (ngSubmit)="enviar()">
      <label>Correo
        <input name="correo" type="email" [(ngModel)]="correo" required>
      </label>
      <label>Contraseña
        <input name="password" type="password" [(ngModel)]="password" required>
      </label>
      <button type="submit" [disabled]="f.invalid">Ingresar</button>
    </form>
    @if (error()) { <p class="error">{{ error() }}</p> }
    <p>¿No tienes cuenta? <a routerLink="/registro">Regístrate</a></p>
  `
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
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }
}