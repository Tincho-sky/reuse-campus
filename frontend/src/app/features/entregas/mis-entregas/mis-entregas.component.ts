/**
 * Vista de entregas e intercambios en los que participa el usuario (/mis-entregas).
 * Muestra el estado y permite al propietario confirmar la entrega (pasa a COMPLETADA).
 */
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { SesionService } from '../../../core/services/sesion.service';
import { Entrega } from '../../../core/models';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-mis-entregas',
  imports: [DatePipe],
  templateUrl: './mis-entregas.component.html',
  styleUrl: './mis-entregas.component.css',
})
export class MisEntregasComponent implements OnInit {
  private api = inject(ApiService);
  sesion = inject(SesionService);
  entregas = signal<Entrega[]>([]);
  aviso = signal('');
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.misEntregas().subscribe({
      next: (d) => this.entregas.set(d),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }

  completar(id: number) {
    this.aviso.set('');
    this.error.set('');
    this.api.completarEntrega(id).subscribe({
      next: () => {
        this.aviso.set('Entrega confirmada. La publicación quedó ENTREGADA.');
        this.cargar();
      },
      error: (err) => {
        this.error.set(mensajeDeError(err));
        this.cargar();
      },
    });
  }
}
