/**
 * Página del catálogo público de publicaciones (/publicaciones).
 * Lista los artículos publicados y permite a usuarios logueados enviar solicitudes
 * en publicaciones DISPONIBLES que no sean propias.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { SesionService } from '../../../core/services/sesion.service';
import { Publicacion } from '../../../core/models';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-publicaciones-lista',
  imports: [FormsModule],
  templateUrl: './publicaciones-lista.component.html',
  styleUrl: './publicaciones-lista.component.css',
})
export class PublicacionesListaComponent implements OnInit {
  private api = inject(ApiService);
  sesion = inject(SesionService);
  publicaciones = signal<Publicacion[]>([]);
  cargando = signal(true);
  error = signal('');
  aviso = signal('');
  mensajes: Record<number, string> = {};

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.listarPublicaciones().subscribe({
      next: (datos) => {
        this.publicaciones.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(mensajeDeError(err));
        this.cargando.set(false);
      },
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
      error: (err) => {
        this.error.set(mensajeDeError(err));
        this.cargar();
      },
    });
  }
}
