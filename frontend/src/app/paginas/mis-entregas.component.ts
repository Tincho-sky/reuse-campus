/**
 * Vista de entregas e intercambios en los que participa el usuario (/mis-entregas).
 * Muestra el estado y permite al propietario confirmar la entrega (pasa a COMPLETADA).
 */
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../api.service';
import { SesionService } from '../sesion.service';
import { Entrega } from '../modelos';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-mis-entregas',
  imports: [DatePipe],
  template: `
    <h2>Mis entregas</h2>
    @if (aviso()) { <p class="exito">{{ aviso() }}</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }
    @for (e of entregas(); track e.id) {
      <article class="tarjeta">
        <span class="estado">{{ e.estado }}</span>
        <h3>{{ e.publicacion_titulo }}</h3>
        <small>Propietario: {{ e.propietario }} · Receptor: {{ e.receptor }}</small>
        @if (e.fecha_entrega) {
          <p><small>Entregado el {{ e.fecha_entrega | date: 'short' }}</small></p>
        }
        @if (e.estado === 'PENDIENTE') {
          @if (e.propietario_id === sesion.usuario()?.id) {
            <div class="fila">
              <button (click)="completar(e.id)">Confirmar entrega</button>
            </div>
          } @else {
            <p><small>Esperando que el propietario confirme la entrega.</small></p>
          }
        }
      </article>
    } @empty {
      <p>Aún no tienes entregas.</p>
    }
  `
})
export class MisEntregasComponent implements OnInit {
  private api = inject(ApiService);
  sesion = inject(SesionService);
  entregas = signal<Entrega[]>([]);
  aviso = signal('');
  error = signal('');

  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.misEntregas().subscribe({
      next: (d) => this.entregas.set(d),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }

  completar(id: number) {
    this.aviso.set('');
    this.error.set('');
    this.api.completarEntrega(id).subscribe({
      next: () => { this.aviso.set('Entrega confirmada. La publicación quedó ENTREGADA.'); this.cargar(); },
      error: (err) => { this.error.set(mensajeDeError(err)); this.cargar(); }
    });
  }
}