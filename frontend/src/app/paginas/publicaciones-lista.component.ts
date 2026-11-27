/**
 * Página del catálogo público de publicaciones (/publicaciones).
 * Lista los artículos publicados y permite a usuarios logueados enviar solicitudes
 * en publicaciones DISPONIBLES que no sean propias.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { SesionService } from '../sesion.service';
import { Publicacion } from '../modelos';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-publicaciones-lista',
  imports: [FormsModule],
  template: `
    <h2>Publicaciones</h2>
    @if (aviso()) { <p class="exito">{{ aviso() }}</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (cargando()) { <p>Cargando...</p> }
    @for (p of publicaciones(); track p.id) {
      <article class="tarjeta">
        <span class="estado">{{ p.estado }}</span>
        <h3>{{ p.titulo }}</h3>
        <p>{{ p.descripcion }}</p>
        <small>{{ p.categoria }} · {{ p.modalidad }} · Publicado por {{ p.propietario }}</small>
        @if (sesion.estaLogueado() && p.estado === 'DISPONIBLE' && p.usuario_id !== sesion.usuario()?.id) {
          <div class="fila">
            <input placeholder="Mensaje para el propietario (opcional)" [(ngModel)]="mensajes[p.id]">
            <button (click)="solicitar(p.id)">Solicitar</button>
          </div>
        }
      </article>
    } @empty {
      @if (!cargando() && !error()) { <p>Aún no hay publicaciones.</p> }
    }
  `
})
export class PublicacionesListaComponent implements OnInit {
  private api = inject(ApiService);
  sesion = inject(SesionService);
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(true);
  error = signal('');
  aviso = signal('');
  mensajes: Record<number, string> = {};

  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.listarPublicaciones().subscribe({
      next: (datos) => { this.publicaciones.set(datos); this.cargando.set(false); },
      error: (err) => { this.error.set(mensajeDeError(err)); this.cargando.set(false); }
    });
  }

  solicitar(id: number) {
    this.aviso.set('');
    this.error.set('');
    this.api.crearSolicitud(id, this.mensajes[id] ?? '').subscribe({
      next: () => {
        this.mensajes[id] = '';
        this.aviso.set('Solicitud enviada. La puedes ver en "Mis solicitudes".');
      },
      error: (err) => { this.error.set(mensajeDeError(err)); this.cargar(); }
    });
  }
}