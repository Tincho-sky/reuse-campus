/**
 * Modelo de datos para una solicitud sobre una publicación.
 */
export interface Solicitud {
  id: number;
  publicacion_id: number;
  solicitante_id: number;
  mensaje: string | null;
  fecha_solicitud: string;
  estado: string;
  publicacion_titulo?: string;
  publicacion_estado?: string;
  solicitante?: string;
}
