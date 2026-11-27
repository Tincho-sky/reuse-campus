/**
 * Panel exclusivo para administradores (/admin/usuarios).
 * Lista todos los usuarios registrados y permite activar o desactivar cuentas.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../api.service';
import { SesionService } from '../sesion.service';
import { Usuario } from '../modelos';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-admin-usuarios',
  template: `
    <h2>Administración de usuarios</h2>
    @if (error()) { <p class="error">{{ error() }}</p> }
    <table class="tabla">
      <thead>
        <tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr>
      </thead>
      <tbody>
        @for (u of usuarios(); track u.id) {
          <tr>
            <td>{{ u.id }}</td>
            <td>{{ u.nombre }}</td>
            <td>{{ u.correo }}</td>
            <td>{{ u.rol }}</td>
            <td>{{ u.estado }}</td>
            <td>
              @if (u.id !== sesion.usuario()?.id) {
                <button (click)="cambiar(u)">{{ u.estado === 'ACTIVO' ? 'Desactivar' : 'Activar' }}</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `
})
export class AdminUsuariosComponent implements OnInit {
  private api = inject(ApiService);
  sesion = inject(SesionService);
  usuarios = signal<Usuario[]>([]);
  error = signal('');

  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.listarUsuarios().subscribe({
      next: (d) => this.usuarios.set(d),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }

  cambiar(u: Usuario) {
    this.error.set('');
    const nuevo = u.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    this.api.cambiarEstadoUsuario(u.id, nuevo).subscribe({
      next: () => this.cargar(),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }
}