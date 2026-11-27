/**
 * Interfaces TypeScript que tipan los datos intercambiados con la API:
 * Usuario, Publicacion, Solicitud, Entrega y LoginRespuesta.
 */
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: string;
}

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

export interface Entrega {
  id: number;
  publicacion_id: number;
  solicitud_id: number;
  propietario_id: number;
  receptor_id: number;
  fecha_acuerdo: string;
  fecha_entrega: string | null;
  estado: string;
  publicacion_titulo: string;
  propietario: string;
  receptor: string;
}

export interface LoginRespuesta {
  token: string;
  usuario: Usuario;
}