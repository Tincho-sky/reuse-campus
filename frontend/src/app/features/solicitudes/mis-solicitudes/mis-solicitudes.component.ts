/**
 * Vista de solicitudes enviadas por el usuario actual (/mis-solicitudes).
 * Muestra su estado y permite cancelar aquellas que sigan PENDIENTES.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { Solicitud } from '../../../core/models';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-mis-solicitudes',
  templateUrl: './mis-solicitudes.component.html',
  styleUrl: './mis-solicitudes.component.css',
})
export class MisSolicitudesComponent implements OnInit {
  private api = inject(ApiService);
  solicitudes = signal<Solicitud[]>([]);
  aviso = signal('');
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.misSolicitudes().subscribe({
      next: (d) => this.solicitudes.set(d),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }

  cancelar(id: number) {
    this.aviso.set('');
    this.error.set('');
    this.api.cancelarSolicitud(id).subscribe({
      next: () => {
        this.aviso.set('Solicitud cancelada.');
        this.cargar();
      },
      error: (err) => {
        this.error.set(mensajeDeError(err));
        this.cargar();
      },
    });
  }
}
