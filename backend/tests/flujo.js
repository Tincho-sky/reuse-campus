/**
 * Prueba automática de extremo a extremo (npm test) contra la API real.
 * Crea 3 usuarios y verifica el flujo completo (publicar -> solicitar -> aceptar -> entregar),
 * además de las reglas de negocio RN01-RN18 y códigos de error HTTP.
 */
// Prueba automática del flujo completo. Requiere el servidor encendido.
const BASE = process.env.API || 'http://localhost:3000/api';
const sufijo = Date.now();
let ok = 0, fallos = 0;

async function llamar(metodo, ruta, { token, cuerpo } = {}) {
  const res = await fetch(BASE + ruta, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined
  });
  let datos = null;
  try { datos = await res.json(); } catch { /* sin cuerpo */ }
  return { status: res.status, datos };
}

function probar(descripcion, condicion, recibido = '') {
  if (condicion) { ok++; console.log(`  PASS  ${descripcion}`); }
  else { fallos++; console.log(`  FAIL  ${descripcion}  (recibido: ${recibido})`); }
}

async function crearUsuario(nombre) {
  const correo = `${nombre.toLowerCase()}.${sufijo}@test.cl`;
  const reg = await llamar('POST', '/usuarios/registro', { cuerpo: { nombre, correo, password: '123456' } });
  const login = await llamar('POST', '/usuarios/login', { cuerpo: { correo, password: '123456' } });
  return { id: reg.datos.id, token: login.datos.token };
}

const estadoDe = async (id) => (await llamar('GET', `/publicaciones/${id}`)).datos.estado;

(async () => {
  const A = await crearUsuario('Ana');   // dueña
  const B = await crearUsuario('Beto');
  const C = await crearUsuario('Carla');
  const datosPub = { titulo: 'Calculadora', descripcion: 'Casi nueva', categoria: 'Calculadoras', modalidad: 'DONACION' };

  console.log('\nFlujo principal');
  let r = await llamar('POST', '/publicaciones', { cuerpo: datosPub });
  probar('RN01 publicar sin sesión -> 401', r.status === 401, r.status);

  r = await llamar('POST', '/publicaciones', { token: A.token, cuerpo: datosPub });
  probar('RN01/RN02 publicar con sesión -> 201', r.status === 201, r.status);
  const P = r.datos.id;

  r = await llamar('POST', '/solicitudes', { token: A.token, cuerpo: { publicacionId: P } });
  probar('RN03 solicitar la propia publicación -> 403', r.status === 403, r.status);

  r = await llamar('POST', '/solicitudes', { token: B.token, cuerpo: { publicacionId: P, mensaje: 'La necesito' } });
  probar('RN04/RN06 Beto solicita -> 201', r.status === 201, r.status);
  const S1 = r.datos.id;

  r = await llamar('POST', '/solicitudes', { token: B.token, cuerpo: { publicacionId: P } });
  probar('RN05 solicitud duplicada -> 409', r.status === 409, r.status);

  r = await llamar('POST', '/solicitudes', { token: C.token, cuerpo: { publicacionId: P } });
  probar('RN06 Carla también solicita -> 201', r.status === 201, r.status);
  const S2 = r.datos.id;

  r = await llamar('GET', `/solicitudes/publicacion/${P}`, { token: B.token });
  probar('RN07 un no propietario no ve las solicitudes -> 403', r.status === 403, r.status);

  r = await llamar('GET', `/solicitudes/publicacion/${P}`, { token: A.token });
  probar('RN07 el propietario ve 2 solicitudes -> 200', r.status === 200 && r.datos.length === 2, r.status);

  r = await llamar('PATCH', `/solicitudes/${S1}/aceptar`, { token: B.token });
  probar('RN07 un no propietario no puede aceptar -> 403', r.status === 403, r.status);

  r = await llamar('PATCH', `/solicitudes/${S1}/aceptar`, { token: A.token });
  probar('RN08/RN11 aceptar crea entrega PENDIENTE -> 201', r.status === 201 && r.datos.estado === 'PENDIENTE', r.status);
  const E = r.datos.id;

  probar('RN09 la publicación queda RESERVADA', (await estadoDe(P)) === 'RESERVADA');

  r = await llamar('GET', `/solicitudes/publicacion/${P}`, { token: A.token });
  const est = Object.fromEntries(r.datos.map((s) => [s.id, s.estado]));
  probar('RN08 la solicitud elegida queda ACEPTADA', est[S1] === 'ACEPTADA', est[S1]);
  probar('RN10 la otra pendiente queda RECHAZADA', est[S2] === 'RECHAZADA', est[S2]);

  r = await llamar('POST', '/solicitudes', { token: C.token, cuerpo: { publicacionId: P } });
  probar('RN12 solicitar una RESERVADA -> 409', r.status === 409, r.status);

  r = await llamar('PATCH', `/solicitudes/${S1}/aceptar`, { token: A.token });
  probar('RN08 no se puede aceptar dos veces -> 409', r.status === 409, r.status);

  r = await llamar('PATCH', `/entregas/${E}/completar`, { token: B.token });
  probar('RN18 confirmar sin ser propietario -> 403', r.status === 403, r.status);

  r = await llamar('PATCH', `/entregas/${E}/completar`, { token: A.token });
  probar('RN14 confirmar entrega -> COMPLETADA', r.status === 200 && r.datos.estado === 'COMPLETADA', r.status);
  probar('RN14 la publicación queda ENTREGADA', (await estadoDe(P)) === 'ENTREGADA');

  r = await llamar('POST', '/solicitudes', { token: C.token, cuerpo: { publicacionId: P } });
  probar('RN15 solicitar una ENTREGADA -> 409', r.status === 409, r.status);

  console.log('\nOtras reglas');
  r = await llamar('POST', '/publicaciones', { token: A.token, cuerpo: datosPub });
  const P2 = r.datos.id;
  r = await llamar('PUT', `/publicaciones/${P2}`, { token: A.token, cuerpo: { ...datosPub, estado: 'ENTREGADA' } });
  probar('RN13 el estado no se puede forzar desde el body', r.status === 200 && r.datos.estado === 'DISPONIBLE', r.datos?.estado);

  r = await llamar('POST', '/solicitudes', { token: C.token, cuerpo: { publicacionId: P2 } });
  const S3 = r.datos.id;
  r = await llamar('PATCH', `/solicitudes/${S3}/cancelar`, { token: A.token });
  probar('RN16 cancelar solicitud ajena -> 403', r.status === 403, r.status);
  r = await llamar('PATCH', `/solicitudes/${S3}/cancelar`, { token: C.token });
  probar('RN16 el solicitante cancela una PENDIENTE -> CANCELADA', r.status === 200 && r.datos.estado === 'CANCELADA', r.status);
  r = await llamar('PATCH', `/solicitudes/${S3}/cancelar`, { token: C.token });
  probar('RN16 no se cancela una que ya no está PENDIENTE -> 409', r.status === 409, r.status);

  console.log('\nErrores y validaciones');
  r = await llamar('GET', '/publicaciones/99999999');
  probar('recurso inexistente -> 404', r.status === 404, r.status);
  r = await llamar('GET', '/publicaciones/abc');
  probar('id inválido -> 400', r.status === 400, r.status);
  r = await llamar('POST', '/publicaciones', { token: A.token, cuerpo: {} });
  probar('datos incompletos -> 400', r.status === 400, r.status);
  r = await llamar('POST', '/usuarios/login', { cuerpo: { correo: `ana.${sufijo}@test.cl`, password: 'incorrecta' } });
  probar('login con clave incorrecta -> 401', r.status === 401, r.status);
  r = await llamar('GET', '/usuarios', { token: A.token });
  probar('un USUARIO no accede a rutas de ADMINISTRADOR -> 403', r.status === 403, r.status);
  r = await llamar('GET', '/entregas/mias');
  probar('ruta protegida sin token -> 401', r.status === 401, r.status);

  console.log(`\nResultado: ${ok} correctas, ${fallos} con fallo`);
  process.exit(fallos ? 1 : 0);
})().catch((e) => { console.error('La prueba se detuvo por un error:', e); process.exit(1); });