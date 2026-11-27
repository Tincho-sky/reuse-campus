/**
 * Punto de entrada del servidor Express (API REST en http://localhost:3000/api).
 * Configura CORS para Angular, parseo JSON, montaje de rutas (/usuarios,
 * /publicaciones, /solicitudes, /entregas), respuesta 404 y manejo central de errores.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ErrorNegocio } = require('./errores');
const usuarios = require('./routes/usuarios');
const publicaciones = require('./routes/publicaciones');
const solicitudes = require('./routes/solicitudes');
const entregas = require('./routes/entregas');

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

app.get('/api/salud', (req, res) => res.json({ ok: true }));
app.use('/api/usuarios', usuarios);
app.use('/api/publicaciones', publicaciones);
app.use('/api/solicitudes', solicitudes);
app.use('/api/entregas', entregas);

// Ruta que no existe
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejo central de errores
app.use((err, req, res, next) => {
  if (err instanceof ErrorNegocio) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));