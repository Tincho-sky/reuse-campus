/**
 * Panel del propietario para gestionar sus publicaciones (/mis-publicaciones).
 * Permite editar o cancelar publicaciones DISPONIBLES y revisar las solicitudes
 * recibidas para aceptarlas (iniciando la entrega) o rechazarlas.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../api.service';
import { Publicacion, Solicitud } from '../modelos';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-mis-publicaciones',
  imports: [RouterLink],
  template: `
    <h2>Mis publicaciones</h2>
    @if (aviso()) { <p class="exito">{{ aviso() }}</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }
    @for (p of publicaciones(); track p.id) {
      <article class="tarjeta">
        <span class="estado">{{ p.estado }}</span>
        <h3>{{ p.titulo }}</h3>
        <small>{{ p.categoria }} · {{ p.modalidad }}</small>
        <div class="fila">
          <button class="secundario" (click)="verSolicitudes(p.id)">Ver solicitudes</button>
          @if (p.estado === 'DISPONIBLE') {
            <a class="boton secundario" [routerLink]="['/publicaciones', p.id, 'editar']">Editar</a>
            <button class="peligro" (click)="cancelar(p.id)">Cancelar publicación</button>
          }
        </div>
        @if (solicitudes()[p.id]; as lista) {
          @for (s of lista; track s.id) {
            <div class="solicitud">
              <div>
                <strong>{{ s.solicitante }}</strong>: {{ s.mensaje || '(sin mensaje)' }}
                <span class="estado">{{ s.estado }}</span>
              </div>
              @if (s.estado === 'PENDIENTE' && p.estado === 'DISPONIBLE') {
                <div class="fila">
                  <button (click)="aceptar(s.id, p.id)">Aceptar</button>
                  <button class="peligro" (click)="rechazar(s.id, p.id)">Rechazar</button>
                </div>
              }
            </div>
          } @empty {
            <p>Esta publicación aún no tiene solicitudes.</p>
          }
        }
      </article>
    } @empty {
      <p>Aún no has publicado nada.</p>
    }
  `
})
export class MisPublicacionesComponent implements OnInit {
  private api = inject(ApiService);
  publicaciones = signal<Publicacion[]>([]);
  solicitudes = signal<Record<number, Solicitud[]>>({});
  aviso = signal('');
  error = signal('');

  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.misPublicaciones().subscribe({
      next: (d) => this.publicaciones.set(d),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }

  verSolicitudes(id: number) {
    this.api.solicitudesDePublicacion(id).subscribe({
      next: (lista) => this.solicitudes.update((m) => ({ ...m, [id]: lista })),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }

  aceptar(solicitudId: number, publicacionId: number) {
    this.limpiar();
    this.api.aceptarSolicitud(solicitudId).subscribe({
      next: () => {
        this.aviso.set('Solicitud aceptada: la publicación quedó RESERVADA, las demás pendientes fueron rechazadas y se creó la entrega (ver "Mis entregas").');
        this.refrescar(publicacionId);
      },
      error: (err) => { this.error.set(mensajeDeError(err)); this.refrescar(publicacionId); }
    });
  }

  rechazar(solicitudId: number, publicacionId: number) {
    this.limpiar();
    this.api.rechazarSolicitud(solicitudId).subscribe({
      next: () => { this.aviso.set('Solicitud rechazada.'); this.refrescar(publicacionId); },
      error: (err) => { this.error.set(mensajeDeError(err)); this.refrescar(publicacionId); }
    });
  }

  cancelar(id: number) {
    if (!confirm('¿Cancelar esta publicación? Las solicitudes pendientes serán rechazadas.')) return;
    this.limpiar();
    this.api.cancelarPublicacion(id).subscribe({
      next: () => { this.aviso.set('Publicación cancelada.'); this.refrescar(id); },
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }

  private refrescar(publicacionId: number) {
    this.cargar();
    this.verSolicitudes(publicacionId);
  }

  private limpiar() {
    this.aviso.set('');
    this.error.set('');
  }
}