/**
 * Página de registro de nuevos usuarios (/registro).
 * Valida el formulario (contraseña mínimo 6 caracteres) y crea la cuenta en la API.
 */
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-registro',
  imports: [FormsModule],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css',
})
export class RegistroComponent {
  private api = inject(ApiService);
  nombre = '';
  correo = '';
  password = '';
  error = signal('');
  exito = signal('');

  enviar() {
    this.error.set('');
    this.exito.set('');
    this.api.registrar({ nombre: this.nombre, correo: this.correo, password: this.password }).subscribe({
      next: () => this.exito.set('Cuenta creada. Ya puedes iniciar sesión.'),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }
}
