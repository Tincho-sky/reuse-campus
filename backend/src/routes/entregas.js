/**
 * Rutas de entregas (/api/entregas).
 * Lista entregas donde el usuario participa (propietario o receptor) y permite al
 * propietario confirmar la entrega (pasa entrega a COMPLETADA y publicación a ENTREGADA).
 */
const router = require('express').Router();
const pool = require('../db');
const { ErrorNegocio, idDe } = require('../errores');
const usuarioActual = require('../middleware/usuarioActual');

// Entregas donde participo (como propietario o receptor)
router.get('/mias', usuarioActual, async (req, res, next) => {
  try {
    const r = await pool.query(
      `select e.*, p.titulo as publicacion_titulo,
              up.nombre as propietario, ur.nombre as receptor
       from entrega e
       join publicacion p on p.id = e.publicacion_id
       join usuario up on up.id = e.propietario_id
       join usuario ur on ur.id = e.receptor_id
       where e.propietario_id = $1 or e.receptor_id = $1
       order by e.fecha_acuerdo desc`, [req.usuario.id]);
    res.json(r.rows);
  } catch (err) { next(err); }
});

// Confirmar entrega (RN13 y RN14)
router.patch('/:id/completar', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const completada = await pool.transaccion(async (db) => {
      const er = await db.query('select * from entrega where id = $1 for update', [id]);
      const e = er.rows[0];
      if (!e) throw new ErrorNegocio(404, 'Entrega no encontrada');
      if (e.propietario_id !== req.usuario.id) {
        throw new ErrorNegocio(403, 'Solo el propietario puede confirmar la entrega');
      }
      if (e.estado !== 'PENDIENTE') {
        throw new ErrorNegocio(409, `La entrega ya está ${e.estado}`);
      }
      const u = await db.query(
        `update entrega set estado = 'COMPLETADA', fecha_entrega = now()
         where id = $1 returning *`, [id]);
      // La publicación solo puede pasar a ENTREGADA desde RESERVADA (RN13, RN14)
      const pu = await db.query(
        `update publicacion set estado = 'ENTREGADA'
         where id = $1 and estado = 'RESERVADA'`, [e.publicacion_id]);
      if (pu.rowCount === 0) {
        throw new ErrorNegocio(409, 'La publicación no está RESERVADA; no se puede marcar como entregada');
      }
      return u.rows[0];
    });
    res.json(completada);
  } catch (err) { next(err); }
});

module.exports = router;