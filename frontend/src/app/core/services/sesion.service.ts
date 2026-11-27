/**
 * Servicio global de sesión reactiva (Angular Signals + localStorage).
 * Expone usuario, estaLogueado, esAdmin y el token JWT; persiste e invalida la sesión.
 */
import { Injectable, computed, signal } from '@angular/core';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private _usuario = signal<Usuario | null>(this.leer());
  usuario = this._usuario.asReadonly();
  estaLogueado = computed(() => this._usuario() !== null);
  esAdmin = computed(() => this._usuario()?.rol === 'ADMINISTRADOR');

  get token(): string | null {
    try { return localStorage.getItem('token'); } catch { return null; }
  }

  iniciar(token: string, usuario: Usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    this._usuario.set(usuario);
  }

  cerrar() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this._usuario.set(null);
  }

  private leer(): Usuario | null {
    try {
      const texto = localStorage.getItem('usuario');
      return texto ? JSON.parse(texto) : null;
    } catch { return null; }
  }
}
