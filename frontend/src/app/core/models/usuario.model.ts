/**
 * Modelo de datos para un usuario y la respuesta del endpoint de login.
 */
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: string;
}

export interface LoginRespuesta {
  token: string;
  usuario: Usuario;
}
