/**
 * Rutas de solicitudes (/api/solicitudes).
 * Gestiona creación, listado, edición de mensaje, rechazo, cancelación y la
 * aceptación en transacción (PATCH /:id/aceptar: reserva publicación y crea entrega).
 */
const router = require('express').Router();
const pool = require('../db');
const { ErrorNegocio, idDe } = require('../errores');
const usuarioActual = require('../middleware/usuarioActual');

// Crear solicitud
router.post('/', usuarioActual, async (req, res, next) => {
  try {
    const publicacionId = idDe(req.body.publicacionId, 'publicacionId');
    const mensaje = String(req.body.mensaje ?? '').trim();

    const solicitud = await pool.transaccion(async (db) => {
      // Bloquea la publicación para que nadie la cambie mientras validamos
      const pr = await db.query('select * from publicacion where id = $1 for update', [publicacionId]);
      const p = pr.rows[0];
      if (!p) throw new ErrorNegocio(404, 'La publicación no existe');

      if (p.usuario_id === req.usuario.id) {                       // RN03
        throw new ErrorNegocio(403, 'No puedes solicitar tu propia publicación');
      }
      if (p.estado !== 'DISPONIBLE') {                             // RN04, RN12, RN15
        throw new ErrorNegocio(409, `La publicación está ${p.estado} y no recibe solicitudes`);
      }
      const dup = await db.query(
        `select 1 from solicitud
         where publicacion_id = $1 and solicitante_id = $2 and estado = 'PENDIENTE'`,
        [publicacionId, req.usuario.id]);
      if (dup.rows.length > 0) {                                   // RN05
        throw new ErrorNegocio(409, 'Ya tienes una solicitud pendiente para esta publicación');
      }
      const ins = await db.query(                                  // RN06: pueden llegar varias
        `insert into solicitud (publicacion_id, solicitante_id, mensaje)
         values ($1, $2, $3) returning *`,
        [publicacionId, req.usuario.id, mensaje || null]);
      return ins.rows[0];
    });
    res.status(201).json(solicitud);
  } catch (err) {
    if (err.code === '23505') {
      return next(new ErrorNegocio(409, 'Ya tienes una solicitud pendiente para esta publicación'));
    }
    next(err);
  }
});

// Solicitudes que yo hice
router.get('/mias', usuarioActual, async (req, res, next) => {
  try {
    const r = await pool.query(
      `select s.*, p.titulo as publicacion_titulo, p.estado as publicacion_estado
       from solicitud s join publicacion p on p.id = s.publicacion_id
       where s.solicitante_id = $1
       order by s.fecha_solicitud desc`, [req.usuario.id]);
    res.json(r.rows);
  } catch (err) { next(err); }
});

// Solicitudes recibidas por una publicación (solo su propietario, RN07)
router.get('/publicacion/:publicacionId', usuarioActual, async (req, res, next) => {
  try {
    const pid = idDe(req.params.publicacionId, 'id de publicación');
    const pr = await pool.query('select usuario_id from publicacion where id = $1', [pid]);
    if (pr.rows.length === 0) throw new ErrorNegocio(404, 'Publicación no encontrada');
    if (pr.rows[0].usuario_id !== req.usuario.id) {
      throw new ErrorNegocio(403, 'Solo el propietario puede ver las solicitudes de su publicación');
    }
    const r = await pool.query(
      `select s.*, u.nombre as solicitante
       from solicitud s join usuario u on u.id = s.solicitante_id
       where s.publicacion_id = $1
       order by s.fecha_solicitud`, [pid]);
    res.json(r.rows);
  } catch (err) { next(err); }
});

// Editar el mensaje (solo el solicitante y mientras esté PENDIENTE)
router.put('/:id', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const mensaje = String(req.body.mensaje ?? '').trim();
    const sr = await pool.query('select * from solicitud where id = $1', [id]);
    const s = sr.rows[0];
    if (!s) throw new ErrorNegocio(404, 'Solicitud no encontrada');
    if (s.solicitante_id !== req.usuario.id) {
      throw new ErrorNegocio(403, 'Solo quien hizo la solicitud puede modificarla');
    }
    if (s.estado !== 'PENDIENTE') {
      throw new ErrorNegocio(409, `Solo se puede editar una solicitud PENDIENTE (estado actual: ${s.estado})`);
    }
    const r = await pool.query(
      'update solicitud set mensaje = $1 where id = $2 returning *', [mensaje || null, id]);
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

// ACEPTAR: la regla más importante (RN07 a RN11)
router.patch('/:id/aceptar', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const entrega = await pool.transaccion(async (db) => {
      // Bloquea la publicación dueña de esta solicitud
      const pr = await db.query(
        `select p.* from publicacion p
         join solicitud s on s.publicacion_id = p.id
         where s.id = $1 for update of p`, [id]);
      const p = pr.rows[0];
      if (!p) throw new ErrorNegocio(404, 'Solicitud no encontrada');

      if (p.usuario_id !== req.usuario.id) {                        // RN07
        throw new ErrorNegocio(403, 'Solo el propietario de la publicación puede aceptar solicitudes');
      }
      if (p.estado !== 'DISPONIBLE') {                              // evita 2 aceptadas (RN08)
        throw new ErrorNegocio(409, `La publicación está ${p.estado}; ya no se pueden aceptar solicitudes`);
      }
      const sr = await db.query('select * from solicitud where id = $1', [id]);
      const s = sr.rows[0];
      if (s.estado !== 'PENDIENTE') {
        throw new ErrorNegocio(409, `La solicitud está ${s.estado}; solo se puede aceptar una PENDIENTE`);
      }

      await db.query(`update solicitud set estado = 'ACEPTADA' where id = $1`, [id]);           // RN08
      await db.query(`update publicacion set estado = 'RESERVADA' where id = $1`, [p.id]);      // RN09
      await db.query(                                                                           // RN10
        `update solicitud set estado = 'RECHAZADA'
         where publicacion_id = $1 and id <> $2 and estado = 'PENDIENTE'`, [p.id, id]);
      const e = await db.query(                                                                 // RN11
        `insert into entrega (publicacion_id, solicitud_id, propietario_id, receptor_id)
         values ($1, $2, $3, $4) returning *`,
        [p.id, id, p.usuario_id, s.solicitante_id]);
      return e.rows[0];
    });
    res.status(201).json(entrega);
  } catch (err) { next(err); }
});

// RECHAZAR (solo el propietario, solo PENDIENTE)
router.patch('/:id/rechazar', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const r = await pool.query(
      `select s.estado, p.usuario_id as propietario_id
       from solicitud s join publicacion p on p.id = s.publicacion_id
       where s.id = $1`, [id]);
    const s = r.rows[0];
    if (!s) throw new ErrorNegocio(404, 'Solicitud no encontrada');
    if (s.propietario_id !== req.usuario.id) {                      // RN07
      throw new ErrorNegocio(403, 'Solo el propietario de la publicación puede rechazar solicitudes');
    }
    if (s.estado !== 'PENDIENTE') {
      throw new ErrorNegocio(409, `La solicitud está ${s.estado}; solo se puede rechazar una PENDIENTE`);
    }
    const u = await pool.query(
      `update solicitud set estado = 'RECHAZADA' where id = $1 returning *`, [id]);
    res.json(u.rows[0]);
  } catch (err) { next(err); }
});

// CANCELAR (solo el solicitante, solo PENDIENTE: RN16)
router.patch('/:id/cancelar', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const r = await pool.query('select * from solicitud where id = $1', [id]);
    const s = r.rows[0];
    if (!s) throw new ErrorNegocio(404, 'Solicitud no encontrada');
    if (s.solicitante_id !== req.usuario.id) {
      throw new ErrorNegocio(403, 'Solo quien hizo la solicitud puede cancelarla');
    }
    if (s.estado !== 'PENDIENTE') {
      throw new ErrorNegocio(409, `Solo puedes cancelar una solicitud mientras esté PENDIENTE (estado actual: ${s.estado})`);
    }
    const u = await pool.query(
      `update solicitud set estado = 'CANCELADA' where id = $1 returning *`, [id]);
    res.json(u.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;