/**
 * Middleware de autorización por rol (ej. ADMINISTRADOR).
 * Comprueba que req.usuario.rol esté incluido en los roles permitidos o responde 403.
 */
module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) {
    return res.status(403).json({ error: 'No tienes permisos para realizar esta operación' });
  }
  next();
};