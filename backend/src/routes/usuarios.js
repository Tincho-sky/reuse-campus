/**
 * Rutas de usuarios y autenticación (/api/usuarios).
 * Incluye registro (bcrypt), login (JWT de 8h), perfil propio (/me) y gestión
 * de estado ACTIVO/INACTIVO exclusiva para ADMINISTRADOR.
 */
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { ErrorNegocio, idDe } = require('../errores');
const usuarioActual = require('../middleware/usuarioActual');
const requiereRol = require('../middleware/requiereRol');

// Registro (siempre como USUARIO)
router.post('/registro', async (req, res, next) => {
  try {
    const { nombre, correo, password } = req.body;
    if (!String(nombre ?? '').trim() || !String(correo ?? '').trim() || !password) {
      throw new ErrorNegocio(400, 'Nombre, correo y contraseña son obligatorios');
    }
    if (String(password).length < 6) {
      throw new ErrorNegocio(400, 'La contraseña debe tener al menos 6 caracteres');
    }
    const hash = await bcrypt.hash(String(password), 10);
    const r = await pool.query(
      `insert into usuario (nombre, correo, password) values ($1, $2, $3)
       returning id, nombre, correo, rol, estado`,
      [String(nombre).trim(), String(correo).trim().toLowerCase(), hash]);
    res.status(201).json(r.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return next(new ErrorNegocio(409, 'Ya existe un usuario con ese correo'));
    }
    next(err);
  }
});

// Login: devuelve un token
router.post('/login', async (req, res, next) => {
  try {
    const { correo, password } = req.body;
    if (!correo || !password) {
      throw new ErrorNegocio(400, 'Correo y contraseña son obligatorios');
    }
    const r = await pool.query(
      'select * from usuario where correo = $1', [String(correo).trim().toLowerCase()]);
    const u = r.rows[0];
    const coincide = u && await bcrypt.compare(String(password), u.password);
    if (!coincide) {
      throw new ErrorNegocio(401, 'Correo o contraseña incorrectos');
    }
    if (u.estado !== 'ACTIVO') {
      throw new ErrorNegocio(403, 'Tu usuario está inactivo');
    }
    const token = jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({
      token,
      usuario: { id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol, estado: u.estado }
    });
  } catch (err) { next(err); }
});

// Mi perfil
router.get('/me', usuarioActual, (req, res) => res.json(req.usuario));

// Actualizar mi nombre
router.put('/me', usuarioActual, async (req, res, next) => {
  try {
    const nombre = String(req.body.nombre ?? '').trim();
    if (!nombre) throw new ErrorNegocio(400, 'El nombre es obligatorio');
    const r = await pool.query(
      `update usuario set nombre = $1 where id = $2
       returning id, nombre, correo, rol, estado`, [nombre, req.usuario.id]);
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

// SOLO ADMINISTRADOR: listar usuarios
router.get('/', usuarioActual, requiereRol('ADMINISTRADOR'), async (req, res, next) => {
  try {
    const r = await pool.query(
      'select id, nombre, correo, rol, estado from usuario order by id');
    res.json(r.rows);
  } catch (err) { next(err); }
});

// SOLO ADMINISTRADOR: activar o desactivar usuarios (no se borran, RN17)
router.patch('/:id/estado', usuarioActual, requiereRol('ADMINISTRADOR'), async (req, res, next) => {
  try {
    const id = idDe(req.params.id);
    const { estado } = req.body;
    if (!['ACTIVO', 'INACTIVO'].includes(estado)) {
      throw new ErrorNegocio(400, 'El estado debe ser ACTIVO o INACTIVO');
    }
    if (id === req.usuario.id) {
      throw new ErrorNegocio(409, 'No puedes cambiar el estado de tu propia cuenta');
    }
    const r = await pool.query(
      `update usuario set estado = $1 where id = $2
       returning id, nombre, correo, rol, estado`, [estado, id]);
    if (r.rows.length === 0) throw new ErrorNegocio(404, 'Usuario no encontrado');
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;