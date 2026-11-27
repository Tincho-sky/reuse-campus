/**
 * Formulario dual para crear o editar una publicación (/publicaciones/nueva y /publicaciones/:id/editar).
 * Si detecta :id en la ruta, precarga la publicación existente para editarla.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../api.service';
import { mensajeDeError } from '../mensaje-error';

@Component({
  selector: 'app-publicacion-nueva',
  imports: [FormsModule],
  template: `
    <h2>{{ id ? 'Editar publicación' : 'Nueva publicación' }}</h2>
    <form #f="ngForm" (ngSubmit)="enviar()">
      <label>Título
        <input name="titulo" [(ngModel)]="titulo" required>
      </label>
      <label>Descripción
        <textarea name="descripcion" [(ngModel)]="descripcion" required></textarea>
      </label>
      <label>Categoría
        <input name="categoria" [(ngModel)]="categoria" required>
      </label>
      <label>Modalidad
        <select name="modalidad" [(ngModel)]="modalidad" required>
          <option value="DONACION">Donación</option>
          <option value="INTERCAMBIO">Intercambio</option>
        </select>
      </label>
      <button type="submit" [disabled]="f.invalid">{{ id ? 'Guardar cambios' : 'Publicar' }}</button>
    </form>
    @if (error()) { <p class="error">{{ error() }}</p> }
  `
})
export class PublicacionNuevaComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  id: number | null = null;
  titulo = signal('');
  descripcion = signal('');
  categoria = signal('');
  modalidad = signal('DONACION');
  error = signal('');

  ngOnInit() {
    const param = this.ruta.snapshot.paramMap.get('id');
    if (param) {
      this.id = Number(param);
      this.api.obtenerPublicacion(this.id).subscribe({
        next: (p) => {
          this.titulo.set(p.titulo);
          this.descripcion.set(p.descripcion);
          this.categoria.set(p.categoria);
          this.modalidad.set(p.modalidad);
        },
        error: (err) => this.error.set(mensajeDeError(err))
      });
    }
  }

  enviar() {
    this.error.set('');
    const datos = {
      titulo: this.titulo(),
      descripcion: this.descripcion(),
      categoria: this.categoria(),
      modalidad: this.modalidad()
    };
    const peticion = this.id
      ? this.api.editarPublicacion(this.id, datos)
      : this.api.crearPublicacion(datos);
    peticion.subscribe({
      next: () => this.router.navigate([this.id ? '/mis-publicaciones' : '/publicaciones']),
      error: (err) => this.error.set(mensajeDeError(err))
    });
  }
}