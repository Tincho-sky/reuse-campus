/**
 * Panel del propietario para gestionar sus publicaciones (/mis-publicaciones).
 * Permite editar o cancelar publicaciones DISPONIBLES y revisar las solicitudes
 * recibidas para aceptarlas (iniciando la entrega) o rechazarlas.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Publicacion, Solicitud } from '../../../core/models';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-mis-publicaciones',
  imports: [RouterLink],
  templateUrl: './mis-publicaciones.component.html',
  styleUrl: './mis-publicaciones.component.css',
})
export class MisPublicacionesComponent implements OnInit {
  private api = inject(ApiService);
  publicaciones = signal<Publicacion[]>([]);
  solicitudes = signal<Record<number, Solicitud[]>>({});
  aviso = signal('');
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.misPublicaciones().subscribe({
      next: (d) => this.publicaciones.set(d),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }

  verSolicitudes(id: number) {
    this.api.solicitudesDePublicacion(id).subscribe({
      next: (lista) => this.solicitudes.update((m) => ({ ...m, [id]: lista })),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }

  aceptar(solicitudId: number, publicacionId: number) {
    this.limpiar();
    this.api.aceptarSolicitud(solicitudId).subscribe({
      next: () => {
        this.aviso.set(
          'Solicitud aceptada: la publicación quedó RESERVADA, las demás pendientes fueron rechazadas y se creó la entrega (ver "Mis entregas").'
        );
        this.refrescar(publicacionId);
      },
      error: (err) => {
        this.error.set(mensajeDeError(err));
        this.refrescar(publicacionId);
      },
    });
  }

  rechazar(solicitudId: number, publicacionId: number) {
    this.limpiar();
    this.api.rechazarSolicitud(solicitudId).subscribe({
      next: () => {
        this.aviso.set('Solicitud rechazada.');
        this.refrescar(publicacionId);
      },
      error: (err) => {
        this.error.set(mensajeDeError(err));
        this.refrescar(publicacionId);
      },
    });
  }

  cancelar(id: number) {
    if (!confirm('¿Cancelar esta publicación? Las solicitudes pendientes serán rechazadas.')) return;
    this.limpiar();
    this.api.cancelarPublicacion(id).subscribe({
      next: () => {
        this.aviso.set('Publicación cancelada.');
        this.refrescar(id);
      },
      error: (err) => this.error.set(mensajeDeError(err)),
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
