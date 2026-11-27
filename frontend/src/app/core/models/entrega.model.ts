/**
 * Modelo de datos para una entrega o intercambio generado al aceptar una solicitud.
 */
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
