/**
 * Middleware de autenticación JWT.
 * Verifica el token "Bearer" y consulta al usuario en BD en cada petición para
 * confirmar que exista y siga ACTIVO, cargando sus datos en req.usuario.
 */
const jwt = require('jsonwebtoken');
const pool = require('../db');

// Verifica el token del encabezado "Authorization: Bearer <token>"
module.exports = async function usuarioActual(req, res, next) {
  try {
    const [tipo, token] = (req.header('Authorization') || '').split(' ');
    if (tipo !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta operación' });
    }

    let payload;
    try {
      console.log('Authorization recibido:', req.header('Authorization'));
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Sesión inválida o expirada. Inicia sesión nuevamente' });
    }

    // Se consulta la BD en cada petición: si el admin desactiva a alguien, deja de funcionar al instante
    const r = await pool.query(
      'select id, nombre, correo, rol, estado from usuario where id = $1', [payload.id]);
    if (r.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no válido' });
    }
    if (r.rows[0].estado !== 'ACTIVO') {
      return res.status(403).json({ error: 'Tu usuario está inactivo' });
    }
    req.usuario = r.rows[0];
    next();
  } catch (err) { next(err); }
};