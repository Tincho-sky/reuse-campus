/**
 * Rutas de publicaciones (/api/publicaciones).
 * Permite listar, ver detalle, crear, editar (solo propietario y DISPONIBLE)
 * y cancelar lógicamente (rechazando solicitudes pendientes en transacción).
 */
const router = require('express').Router();
const pool = require('../db');
const { ErrorNegocio, idDe } = require('../errores');
const usuarioActual = require('../middleware/usuarioActual');

const MODALIDADES = ['DONACION', 'INTERCAMBIO'];
const vacio = (v) => String(v ?? '').trim() === '';

function validarDatos({ titulo, descripcion, categoria, modalidad }) {
  if (vacio(titulo) || vacio(descripcion) || vacio(categoria) || vacio(modalidad)) {
    throw new ErrorNegocio(400, 'Título, descripción, categoría y modalidad son obligatorios');
  }
  if (!MODALIDADES.includes(modalidad)) {
    throw new ErrorNegocio(400, 'La modalidad debe ser DONACION o INTERCAMBIO');
  }
}

async function obtenerPublicacion(id) {
  const r = await pool.query('select * from publicacion where id = $1', [id]);
  if (r.rows.length === 0) throw new ErrorNegocio(404, 'Publicación no encontrada');
  return r.rows[0];
}

const SELECT_CON_PROPIETARIO = `
  select p.*, u.nombre as propietario
  from publicacion p join usuario u on u.id = p.usuario_id`;

// Listar (opcional ?estado=DISPONIBLE)
router.get('/', async (req, res, next) => {
  try {
    const params = [];
    let where = '';
    if (req.query.estado) {
      params.push(req.query.estado);
      where = 'where p.estado = $1';
    }
    const r = await pool.query(
      `${SELECT_CON_PROPIETARIO} ${where} order by p.fecha_publicacion desc`, params);
    res.json(r.rows);
  } catch (err) { next(err); }
});

// Mis publicaciones (va antes de /:id)
router.get('/mias', usuarioActual, async (req, res, next) => {
  try {
    const r = await pool.query(
      `${SELECT_CON_PROPIETARIO} where p.usuario_id = $1 order by p.fecha_publicacion desc`,
      [req.usuario.id]);
    res.json(r.rows);
  } catch (err) { next(err); }
});

// Ver una
router.get('/:id', async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const r = await pool.query(`${SELECT_CON_PROPIETARIO} where p.id = $1`, [id]);
    if (r.rows.length === 0) throw new ErrorNegocio(404, 'Publicación no encontrada');
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

// Crear (RN01: solo autenticados; RN02: el dueño es quien la crea)
router.post('/', usuarioActual, async (req, res, next) => {
  try {
    validarDatos(req.body);
    const { titulo, descripcion, categoria, modalidad } = req.body;
    const r = await pool.query(
      `insert into publicacion (titulo, descripcion, categoria, modalidad, usuario_id)
       values ($1, $2, $3, $4, $5) returning *`,
      [titulo.trim(), descripcion.trim(), categoria.trim(), modalidad, req.usuario.id]);
    res.status(201).json(r.rows[0]);
  } catch (err) { next(err); }
});

// Editar: solo el propietario y solo si está DISPONIBLE.
// El estado NUNCA se toma del body (RN13).
router.put('/:id', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    validarDatos(req.body);
    const p = await obtenerPublicacion(id);
    if (p.usuario_id !== req.usuario.id) {
      throw new ErrorNegocio(403, 'Solo el propietario puede modificar su publicación');
    }
    if (p.estado !== 'DISPONIBLE') {
      throw new ErrorNegocio(409, `No se puede editar una publicación en estado ${p.estado}`);
    }
    const { titulo, descripcion, categoria, modalidad } = req.body;
    const r = await pool.query(
      `update publicacion set titulo = $1, descripcion = $2, categoria = $3, modalidad = $4
       where id = $5 returning *`,
      [titulo.trim(), descripcion.trim(), categoria.trim(), modalidad, id]);
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

// "Eliminar" = cancelar (borrado lógico, RN17). Solo DISPONIBLE.
router.delete('/:id', usuarioActual, async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const cancelada = await pool.transaccion(async (db) => {
      const r = await db.query('select * from publicacion where id = $1 for update', [id]);
      const p = r.rows[0];
      if (!p) throw new ErrorNegocio(404, 'Publicación no encontrada');
            if (p.usuario_id !== req.usuario.id && req.usuario.rol !== 'ADMINISTRADOR') {
        throw new ErrorNegocio(403, 'Solo el propietario o un administrador puede cancelar la publicación');
      }
      if (p.estado !== 'DISPONIBLE') {
        throw new ErrorNegocio(409, `Solo se puede cancelar una publicación DISPONIBLE (estado actual: ${p.estado})`);
      }
      await db.query(
        `update solicitud set estado = 'RECHAZADA'
         where publicacion_id = $1 and estado = 'PENDIENTE'`, [id]);
      const u = await db.query(
        `update publicacion set estado = 'CANCELADA' where id = $1 returning *`, [id]);
      return u.rows[0];
    });
    res.json(cancelada);
  } catch (err) { next(err); }
});

module.exports = router;