/**
 * Formulario dual para crear o editar una publicación (/publicaciones/nueva y /publicaciones/:id/editar).
 * Si detecta :id en la ruta, precarga la publicación existente para editarla.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { mensajeDeError } from '../../../shared/utils/mensaje-error';

@Component({
  selector: 'app-publicacion-nueva',
  imports: [FormsModule],
  templateUrl: './publicacion-nueva.component.html',
  styleUrl: './publicacion-nueva.component.css',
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
        error: (err) => this.error.set(mensajeDeError(err)),
      });
    }
  }

  enviar() {
    this.error.set('');
    const datos = {
      titulo: this.titulo(),
      descripcion: this.descripcion(),
      categoria: this.categoria(),
      modalidad: this.modalidad(),
    };
    const peticion = this.id
      ? this.api.editarPublicacion(this.id, datos)
      : this.api.crearPublicacion(datos);
    peticion.subscribe({
      next: () => this.router.navigate([this.id ? '/mis-publicaciones' : '/publicaciones']),
      error: (err) => this.error.set(mensajeDeError(err)),
    });
  }
}
