/**
 * Modelo de datos para una publicación de artículo (donación o intercambio).
 */
export interface Publicacion {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: string;
  modalidad: 'DONACION' | 'INTERCAMBIO';
  estado: string;
  fecha_publicacion: string;
  usuario_id: number;
  propietario: string;
}
