/**
 * Servicio centralizado de comunicación HTTP con la API REST (http://localhost:3000/api).
 * Agrupa todos los endpoints de usuarios, publicaciones, solicitudes y entregas.
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Entrega, LoginRespuesta, Publicacion, Solicitud, Usuario } from '../models';

const API = 'http://localhost:3000/api';

export interface DatosPublicacion {
  titulo: string;
  descripcion: string;
  categoria: string;
  modalidad: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ---- Usuarios ----
  registrar(datos: { nombre: string; correo: string; password: string }) {
    return this.http.post<Usuario>(`${API}/usuarios/registro`, datos);
  }
  login(correo: string, password: string) {
    return this.http.post<LoginRespuesta>(`${API}/usuarios/login`, { correo, password });
  }
  listarUsuarios() {
    return this.http.get<Usuario[]>(`${API}/usuarios`);
  }
  cambiarEstadoUsuario(id: number, estado: string) {
    return this.http.patch<Usuario>(`${API}/usuarios/${id}/estado`, { estado });
  }

  // ---- Publicaciones ----
  listarPublicaciones() {
    return this.http.get<Publicacion[]>(`${API}/publicaciones`);
  }
  misPublicaciones() {
    return this.http.get<Publicacion[]>(`${API}/publicaciones/mias`);
  }
  obtenerPublicacion(id: number) {
    return this.http.get<Publicacion>(`${API}/publicaciones/${id}`);
  }
  crearPublicacion(datos: DatosPublicacion) {
    return this.http.post<Publicacion>(`${API}/publicaciones`, datos);
  }
  editarPublicacion(id: number, datos: DatosPublicacion) {
    return this.http.put<Publicacion>(`${API}/publicaciones/${id}`, datos);
  }
  cancelarPublicacion(id: number) {
    return this.http.delete<Publicacion>(`${API}/publicaciones/${id}`);
  }

  // ---- Solicitudes ----
  crearSolicitud(publicacionId: number, mensaje: string) {
    return this.http.post<Solicitud>(`${API}/solicitudes`, { publicacionId, mensaje });
  }
  misSolicitudes() {
    return this.http.get<Solicitud[]>(`${API}/solicitudes/mias`);
  }
  solicitudesDePublicacion(publicacionId: number) {
    return this.http.get<Solicitud[]>(`${API}/solicitudes/publicacion/${publicacionId}`);
  }
  aceptarSolicitud(id: number) {
    return this.http.patch<Entrega>(`${API}/solicitudes/${id}/aceptar`, {});
  }
  rechazarSolicitud(id: number) {
    return this.http.patch<Solicitud>(`${API}/solicitudes/${id}/rechazar`, {});
  }
  cancelarSolicitud(id: number) {
    return this.http.patch<Solicitud>(`${API}/solicitudes/${id}/cancelar`, {});
  }

  // ---- Entregas ----
  misEntregas() {
    return this.http.get<Entrega[]>(`${API}/entregas/mias`);
  }
  completarEntrega(id: number) {
    return this.http.patch<Entrega>(`${API}/entregas/${id}/completar`, {});
  }
}
