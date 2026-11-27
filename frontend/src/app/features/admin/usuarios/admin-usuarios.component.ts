/**
 * Panel exclusivo para administradores (/admin/usuarios).
 * Lista todos los usuarios registrados y permite activar o desactivar cuentas.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { SesionService } from '../../../core/services/sesion.service';
import { Usuario } from '../../../core/models';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-admin-usuarios',
  templateUrl: './admin-usuarios.component.html',
  styleUrl: './admin-usuarios.component.css',
})
export class AdminUsuariosComponent implements OnInit {
  private api = inject(ApiService);
  sesion = inject(SesionService);
  usuarios = signal<Usuario[]>([]);
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.listarUsuarios().subscribe({
      next: (d) => this.usuarios.set(d),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }

  cambiar(u: Usuario) {
    this.error.set('');
    const nuevo = u.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    this.api.cambiarEstadoUsuario(u.id, nuevo).subscribe({
      next: () => this.cargar(),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }
}
