# ReUse Campus

Plataforma web de economía circular para una comunidad educativa. Permite que los integrantes publiquen artículos que ya no usan (libros, componentes, calculadoras, accesorios, materiales) para **donarlos o intercambiarlos**. Otros usuarios pueden solicitar esos artículos y el propietario decide qué solicitud aceptar. El sistema controla los cambios de estado desde la publicación hasta la entrega y conserva el historial.

Proyecto de la **Evaluación Integradora del Electivo Angular**, Ingeniería en Informática, Instituto Profesional Virginio Gómez, sede Chillán (noviembre de 2026).

## Autor

- **Nombre:** [COMPLETAR: tu nombre completo]
- **Modalidad:** individual
- **Repositorio:** https://github.com/Tincho-sky/reuse-campus

## Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Frontend | Angular (componentes standalone separados en `.ts`/`.html`/`.css`, signals, `HttpClient`, interceptor y guards funcionales, carga diferida con `loadComponent`, formularios con `FormsModule`) |
| Backend | Node.js + Express (API REST) |
| Base de datos | Supabase (PostgreSQL), accedida desde el backend con el paquete `pg` |
| Autenticación | JSON Web Tokens (`jsonwebtoken`) y contraseñas cifradas con `bcryptjs` |
| Pruebas | Script automático de Node (`fetch`) y pruebas manuales en la interfaz |
| Control de versiones | Git y GitHub |

## Funcionalidades implementadas

- Registro e inicio de sesión. Contraseñas cifradas y sesión mediante token.
- Dos roles: **USUARIO** y **ADMINISTRADOR**, con comportamiento diferenciado en la interfaz y en el servidor.
- **Publicaciones:** crear, listar, ver, editar (solo si está DISPONIBLE) y cancelar (borrado lógico).
- **Solicitudes:** crear, listar las propias, ver las recibidas por publicación (solo el propietario), editar el mensaje, aceptar, rechazar y cancelar.
- **Entregas/Intercambios:** se generan automáticamente al aceptar una solicitud; el propietario confirma la entrega.
- **Administración:** el administrador lista usuarios, los activa o desactiva y puede cancelar publicaciones.
- Manejo de errores: validaciones, recursos inexistentes, operaciones no permitidas, errores de comunicación entre Angular y la API, con mensajes comprensibles para el usuario.
- Persistencia en Supabase: los datos se conservan al recargar y al reiniciar la aplicación.

## Requisitos

- Node.js 20 o superior y npm
- Angular CLI (`npm install -g @angular/cli`)
- Git
- Una cuenta gratuita en [Supabase](https://supabase.com)

## Instalación y ejecución

### 1. Clonar el repositorio

```
git clone https://github.com/Tincho-sky/reuse-campus.git
cd reuse-campus
```

### 2. Configurar la base de datos (Supabase)

1. Crear un proyecto nuevo en Supabase y anotar la contraseña de la base de datos.
2. Abrir **SQL Editor**, pegar el contenido de [`database/schema.sql`](database/schema.sql) y ejecutarlo. Crea las 4 tablas, las claves foráneas, los controles de estados y los índices únicos parciales.
3. Pulsar **Connect**, elegir la pestaña **Direct**, seleccionar **Session pooler** y copiar la URI de conexión, reemplazando `[YOUR-PASSWORD]` por la contraseña real.

### 3. Backend

```
cd backend
npm install
```

Crear el archivo `backend/.env` tomando como modelo `backend/.env.example`:

```
DATABASE_URL=postgresql://postgres.xxxx:TU-CONTRASEÑA@aws-0-xx.pooler.supabase.com:5432/postgres
PORT=3000
JWT_SECRET=una-clave-larga-y-secreta
```

Se puede generar una clave segura con:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Iniciar el servidor:

```
npm start
```

La API queda disponible en `http://localhost:3000/api`. Una petición a `http://localhost:3000/api/salud` debe responder `{"ok":true}`.

### 4. Frontend

En otra terminal:

```
cd frontend
npm install
ng serve
```

Abrir `http://localhost:4200`. El backend solo acepta peticiones de ese origen (CORS).

### 5. Crear un usuario administrador

Los administradores no pueden registrarse desde la aplicación. Se registra un usuario normal y luego se promueve desde **SQL Editor** de Supabase:

```sql
update usuario set rol = 'ADMINISTRADOR' where correo = 'correo@ejemplo.com';
```

## Estructura de la solución

```
reuse-campus/
├── database/
│   └── schema.sql                 Script SQL: tablas, relaciones e índices
├── backend/
│   ├── .env.example               Plantilla de variables de entorno
│   ├── src/
│   │   ├── index.js               Servidor Express, rutas y manejo central de errores
│   │   ├── db.js                  Conexión a Supabase y función de transacciones
│   │   ├── errores.js             ErrorNegocio y validación de identificadores
│   │   ├── middleware/
│   │   │   ├── usuarioActual.js   Verifica el token y carga al usuario
│   │   │   └── requiereRol.js     Restringe rutas por rol
│   │   └── routes/
│   │       ├── usuarios.js
│   │       ├── publicaciones.js
│   │       ├── solicitudes.js     Incluye la aceptación (transacción)
│   │       └── entregas.js
│   └── tests/
│       └── flujo.js               Prueba automática del flujo y de las reglas
└── frontend/
    └── src/app/
        ├── core/
        │   ├── models/            Interfaces del dominio (usuario, publicación, solicitud, entrega)
        │   ├── services/
        │   │   ├── api.service.ts     Todas las llamadas HTTP a la API
        │   │   └── sesion.service.ts  Estado de la sesión (signals + localStorage)
        │   ├── interceptors/
        │   │   └── auth.interceptor.ts Agrega el token a cada petición
        │   └── guards/            Protección de rutas (auth.guard.ts / admin.guard.ts)
        ├── shared/
        │   └── utils/
        │       └── mensaje-error.ts   Traduce errores HTTP a mensajes legibles
        ├── features/              Vistas por dominio (cada una separada en .ts, .html y .css):
        │   ├── auth/              Login y registro
        │   ├── publicaciones/     Catálogo público, formulario crear/editar y mis publicaciones
        │   ├── solicitudes/       Mis solicitudes
        │   ├── entregas/          Mis entregas
        │   └── admin/             Administración de usuarios
        ├── app.ts / .html / .css  Shell principal y barra de navegación
        ├── app.config.ts          Proveedores globales (router + HttpClient + interceptor)
        └── app.routes.ts          Rutas con carga diferida (loadComponent) y guards
```

## Modelo de datos

| Tabla | Campos principales | Relaciones |
|---|---|---|
| `usuario` | id, nombre, correo (único), password (hash), rol, estado | |
| `publicacion` | id, titulo, descripcion, categoria, modalidad, estado, fecha_publicacion | `usuario_id` → `usuario` |
| `solicitud` | id, mensaje, fecha_solicitud, estado | `publicacion_id` → `publicacion`, `solicitante_id` → `usuario` |
| `entrega` | id, fecha_acuerdo, fecha_entrega, estado | `publicacion_id`, `solicitud_id`, `propietario_id`, `receptor_id` |

Estados: publicación (`DISPONIBLE`, `RESERVADA`, `ENTREGADA`, `CANCELADA`), solicitud (`PENDIENTE`, `ACEPTADA`, `RECHAZADA`, `CANCELADA`), entrega (`PENDIENTE`, `COMPLETADA`). Todos están restringidos con `check` en la base de datos. Dos índices únicos parciales refuerzan a nivel de base de datos que no existan dos solicitudes pendientes del mismo usuario sobre la misma publicación (RN05) ni dos aceptadas por publicación (RN08).

## API REST

| Método y ruta | Acceso | Descripción |
|---|---|---|
| `POST /api/usuarios/registro` | Público | Crea un usuario con rol USUARIO |
| `POST /api/usuarios/login` | Público | Devuelve token y datos del usuario |
| `GET /api/usuarios/me` | Autenticado | Perfil propio |
| `PUT /api/usuarios/me` | Autenticado | Actualiza el nombre propio |
| `GET /api/usuarios` | ADMINISTRADOR | Lista usuarios |
| `PATCH /api/usuarios/:id/estado` | ADMINISTRADOR | Activa o desactiva un usuario |
| `GET /api/publicaciones` | Público | Lista (filtro opcional `?estado=`) |
| `GET /api/publicaciones/mias` | Autenticado | Publicaciones propias |
| `GET /api/publicaciones/:id` | Público | Detalle |
| `POST /api/publicaciones` | Autenticado | Crea (el propietario es quien tiene la sesión) |
| `PUT /api/publicaciones/:id` | Propietario | Edita, solo si está DISPONIBLE |
| `DELETE /api/publicaciones/:id` | Propietario o ADMINISTRADOR | Cancela (borrado lógico) |
| `POST /api/solicitudes` | Autenticado | Crea una solicitud |
| `GET /api/solicitudes/mias` | Autenticado | Solicitudes realizadas |
| `GET /api/solicitudes/publicacion/:id` | Propietario | Solicitudes recibidas |
| `PUT /api/solicitudes/:id` | Solicitante | Edita el mensaje (si está PENDIENTE) |
| `PATCH /api/solicitudes/:id/aceptar` | Propietario | Acepta y genera la entrega |
| `PATCH /api/solicitudes/:id/rechazar` | Propietario | Rechaza |
| `PATCH /api/solicitudes/:id/cancelar` | Solicitante | Cancela (si está PENDIENTE) |
| `GET /api/entregas/mias` | Autenticado | Entregas donde participa |
| `PATCH /api/entregas/:id/completar` | Propietario | Confirma la entrega |

Códigos de estado usados: 200, 201, 400 (datos inválidos), 401 (sin sesión o sesión inválida), 403 (sin permiso), 404 (no existe), 409 (el estado actual no permite la operación) y 500 (error interno).

## Reglas de negocio: dónde están implementadas

| Regla | Implementación |
|---|---|
| RN01 | `POST /publicaciones` exige sesión (`usuarioActual`) |
| RN02 | `usuario_id` se toma de la sesión, nunca del cuerpo; clave foránea en la tabla |
| RN03 | `POST /solicitudes`: se rechaza si el solicitante es el propietario |
| RN04, RN12, RN15 | `POST /solicitudes`: solo se acepta si la publicación está DISPONIBLE |
| RN05 | Validación en `POST /solicitudes` más índice único parcial `una_pendiente_por_usuario` |
| RN06 | Se permiten varias solicitudes mientras la publicación siga DISPONIBLE |
| RN07 | `aceptar`, `rechazar` y `GET /solicitudes/publicacion/:id` verifican que quien actúa sea el propietario |
| RN08 | Solo se acepta con la publicación DISPONIBLE más índice único parcial `una_aceptada_por_publicacion` |
| RN09, RN10, RN11 | `PATCH /solicitudes/:id/aceptar`: una **transacción** que acepta la solicitud, reserva la publicación, rechaza las demás pendientes y crea la entrega PENDIENTE |
| RN13 | El estado nunca se toma del cuerpo en `PUT /publicaciones`; `completar` solo pasa a ENTREGADA desde RESERVADA |
| RN14 | `PATCH /entregas/:id/completar` marca la entrega COMPLETADA y la publicación ENTREGADA en una transacción |
| RN16 | `PATCH /solicitudes/:id/cancelar` solo permite al solicitante y solo en estado PENDIENTE |
| RN17 | No existe borrado físico: se cancelan o desactivan con estados |
| RN18 | Todas las operaciones sensibles validan en el servidor; los guards de Angular son solo comodidad de interfaz |

## Decisiones de diseño

- La aceptación y la confirmación de entrega usan **transacciones** con bloqueo de fila (`for update`), de modo que, ante peticiones simultáneas, la segunda ve el estado ya actualizado.
- Al **cancelar una publicación**, sus solicitudes pendientes pasan a RECHAZADA.
- La **entrega la confirma el propietario**, que es quien entrega el artículo.
- El **rol se lee de la base de datos** en cada petición y no del token, de modo que desactivar a un usuario o cambiar su rol surte efecto de inmediato.
- Las **consultas son parametrizadas** (`$1`, `$2`) para evitar inyección SQL.

## Pruebas realizadas

### Prueba automática

Con el backend encendido, en otra terminal:

```
cd backend
npm test
```

El script `backend/tests/flujo.js` crea tres usuarios nuevos y verifica con `PASS` o `FAIL`:

- El flujo completo pedido: publicar, dos solicitudes de usuarios distintos, aceptar una, publicación RESERVADA, la otra solicitud RECHAZADA, entrega PENDIENTE, confirmación, entrega COMPLETADA y publicación ENTREGADA.
- Las reglas RN01 a RN18 aplicables a la API (propia publicación, duplicada, publicación reservada o entregada, no propietario, cancelación de solicitud ajena, estado no forzable desde el cuerpo).
- Errores: recurso inexistente (404), identificador inválido (400), datos incompletos (400), credenciales incorrectas (401), acceso de un usuario a rutas de administrador (403) y rutas protegidas sin sesión (401).

**Resultado obtenido:** [COMPLETAR: copiar la línea final de `npm test`, por ejemplo "Resultado: 29 correctas, 0 con fallo"]

### Pruebas manuales en la interfaz

Se recorrió en el navegador, con tres usuarios (Ana, Beto y Carla) y un administrador:

- Registro e inicio de sesión; comportamiento diferenciado por rol (el menú *Usuarios* solo aparece al administrador y una ruta de administración escrita a mano redirige a un usuario normal).
- Flujo completo: Ana publica, Beto y Carla solicitan, Ana acepta una, y la publicación queda RESERVADA, la otra solicitud RECHAZADA y se crea la entrega PENDIENTE; Ana confirma y la publicación queda ENTREGADA.
- Situaciones inválidas: solicitar la propia publicación, solicitud duplicada, solicitar una publicación reservada o entregada, y mensajes de error comprensibles.
- Error de comunicación: con el backend apagado la interfaz informa que no puede conectar con el servidor.
- Persistencia: tras recargar la página y reiniciar el backend los datos se conservan, y se verificaron en el *Table Editor* de Supabase.

Evidencias (capturas): [COMPLETAR: agrega aquí, si las tienes, las imágenes de `npm test` y de la interfaz, por ejemplo en una carpeta `docs/` del repositorio].

## Seguridad y limitaciones conocidas

- La contraseña se guarda cifrada con bcrypt y nunca se devuelve por la API.
- El token se guarda en `localStorage`, y vence a las 8 horas. En un entorno de producción convendría usar cookies `HttpOnly`.
- Las variables sensibles (`.env`) no se suben al repositorio; se incluye `.env.example` como plantilla.
- El proyecto no incluye pruebas automáticas del frontend; la interfaz se probó manualmente.
- No hay recuperación de contraseña ni paginación de listados.

## Declaración de uso de inteligencia artificial

### Herramientas utilizadas

| Herramienta | Uso |
|---|---|
| **Claude** (Anthropic) | Herramienta principal. Guía paso a paso, generación del código y apoyo en la depuración |
| **Antigravity** | Asistente de programación usado para revisar el proyecto y localizar un error de ejecución del frontend. [COMPLETAR: indica si modificó archivos; puedes comprobarlo con `git diff` y el historial de commits] |
| **Gemini** | Consultas conceptuales como apoyo y consultor. [COMPLETAR: indica sobre qué temas consultaste] |

### Tareas concretas en que se usó IA

- Planificación del trabajo por etapas y de los commits.
- Diseño del modelo de datos y escritura del script SQL (`database/schema.sql`).
- Código del backend: servidor Express, rutas, middleware de autenticación y roles, transacciones y manejo de errores.
- Código del frontend: servicios, interceptor, guards, componentes y estilos.
- Prueba automática `backend/tests/flujo.js`.
- Depuración: un problema por el que el frontend no enviaba el token a la API, y un conflicto de credenciales de Git entre dos cuentas de GitHub en un equipo de laboratorio.
- Redacción de esta documentación.

### Qué partes fueron generadas o propuestas con IA

El código fuente del backend y del frontend, el script SQL, la prueba automática y la documentación fueron **generados por Claude** y entregados al estudiante por etapas, con explicaciones de qué hace cada parte y qué debe poder justificar. Antigravity intervino en la revisión del error indicado arriba.

### Qué hizo, adaptó y corrigió el estudiante

- Eligió usar **Supabase** (PostgreSQL) como base de datos relacional en lugar de MySQL.
- Creó el repositorio público y gestionó el trabajo con Git: configuración de identidad, `commit` y `push` por etapas, y resolución del conflicto de credenciales entre cuentas.
- Creó el proyecto en Supabase, ejecutó el script SQL y obtuvo la cadena de conexión (Session pooler).
- Configuró el archivo `.env`, instaló las dependencias y puso en marcha backend y frontend.
- Detectó que la solicitud fallaba con error 401 al probar la interfaz, aportó las capturas y los mensajes de error de la consola y la pestaña de red para el diagnóstico, y resolvió el problema de ejecución con ayuda de Antigravity.
- Creó el usuario administrador: generó el hash de contraseña con bcrypt y actualizó el rol en la base de datos.
- Ejecutó todas las pruebas descritas arriba y verificó los resultados en la interfaz y en Supabase.
- Cambios manuales al código fuente: [COMPLETAR: describe con exactitud lo que realmente cambiaste, o escribe "ninguno, salvo retirar líneas de depuración `console.log`"].

### Cómo verificó que el resultado funcionaba y cumplía las reglas

1. Ejecutó la prueba automática `npm test`, que comprueba el flujo y las reglas de negocio contra la base de datos real.
2. Recorrió el flujo completo en la interfaz con varios usuarios y con el administrador.
3. Probó las situaciones inválidas y confirmó que la interfaz muestra los mensajes de error del servidor.
4. Revisó en el *Table Editor* de Supabase que los estados de publicaciones, solicitudes y entregas cambian como indican las reglas.
5. Reinició backend y frontend y recargó el navegador para comprobar la persistencia.

Durante la interrogación no se utilizará inteligencia artificial.

## Historial de desarrollo (commits)

| Etapa | Contenido |
|---|---|
| 1 | Modelo de datos en Supabase |
| 2 | Backend Express con API de usuarios y publicaciones |
| 3 | Frontend Angular con listado, registro y publicación |
| 4 | Reglas de negocio RN01 a RN18 con transacciones |
| 5 | Login con JWT, roles, administración de usuarios y pruebas automáticas |
| 6 | Frontend completo: solicitudes, aceptación, entregas y administración |
| 7 | Documentación (README) |
