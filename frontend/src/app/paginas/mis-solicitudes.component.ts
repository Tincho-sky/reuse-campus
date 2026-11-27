/**
 * Vista de solicitudes enviadas por el usuario actual (/mis-solicitudes).
 * Muestra su estado y permite cancelar aquellas que sigan PENDIENTES.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../api.service';
import { Solicitud } from '../modelos';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-mis-solicitudes',
  template: `
    <h2>Mis solicitudes</h2>
    @if (aviso()) { <p class="exito">{{ aviso() }}</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }
    @for (s of solicitudes(); track s.id) {
      <article class="tarjeta">
        <span class="estado">{{ s.estado }}</span>
        <h3>{{ s.publicacion_titulo }}</h3>
        <small>Publicación: {{ s.publicacion_estado }} · Mensaje: {{ s.mensaje || 'sin mensaje' }}</small>
        @if (s.estado === 'PENDIENTE') {
          <div class="fila">
            <button class="peligro" (click)="cancelar(s.id)">Cancelar solicitud</button>
          </div>
        }
      </article>
    } @empty {
      <p>Aún no has hecho solicitudes.</p>
    }
  `
})
export class MisSolicitudesComponent implements OnInit {
  private api = inject(ApiService);
  solicitudes = signal<Solicitud[]>([]);
  aviso = signal('');
  error = signal('');

  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.misSolicitudes().subscribe({
      next: (d) => this.solicitudes.set(d),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }

  cancelar(id: number) {
    this.aviso.set('');
    this.error.set('');
    this.api.cancelarSolicitud(id).subscribe({
      next: () => { this.aviso.set('Solicitud cancelada.'); this.cargar(); },
      error: (err) => { this.error.set(mensajeDeError(err)); this.cargar(); }
    });
  }
}