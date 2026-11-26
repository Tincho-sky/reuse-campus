const pool = require('../db');

// TEMPORAL: lee el ID desde un encabezado. NO es seguro.
// En la etapa de login se reemplaza por verificación de token.
module.exports = async function usuarioActual(req, res, next) {
  try {
    const id = Number(req.header('x-usuario-id'));
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(401).json({ error: 'Debes identificarte para realizar esta operación' });
    }
    const r = await pool.query(
      'select id, nombre, correo, rol, estado from usuario where id = $1', [id]
    );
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