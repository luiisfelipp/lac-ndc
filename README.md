# LAC CTBT Community

Comunidad para quienes implementan, representan, estudian y apoyan el TPCE/CTBT en Latinoamérica y el Caribe. Demo publicada en https://lac-ctbt.com. **Prototipo: las rutas de incorporación técnica son el primer caso de uso.** Consulta [verificación por fases](docs/phase-checks.md).

## Onboarding por rol técnico

Se amplió la comunidad con un módulo piloto de aprendizaje estructurado en `/onboarding`: rutas para analistas NDC, operadores y gestores, hitos progresivos, evidencias propias, aprobación por administrador, historial y reevaluación configurable. Los roles técnicos no otorgan permisos administrativos. CCHEN se entiende exclusivamente como institución chilena, sin atribuciones especiales sobre otros países.

El administrador del software aprueba competencias; no se permite autoaprobación. Las propuestas iniciales necesitan validación técnica y no son un currículo oficial CTBTO. Consultar un recurso o completar un hito local no equivale a acreditar un curso de CTBTO. Revisa [investigación, matriz propuesta, API y pendientes](docs/onboarding-framework.md).

Para preparar el módulo: `npm.cmd run db:generate`, `npm.cmd run db:migrate` y `npm.cmd run onboarding:seed -w backend`. El último comando crea solo tres rutas versionadas, sin cuentas ni progreso ficticio. Las rutas son inmutables; el administrador crea versiones nuevas mediante la interfaz. La periodicidad de reevaluación queda sin definir en los pilotos hasta contar con criterios aprobados.

## Cooperación regional y fichas de país

Se incorpora `/region` con 14 fichas documentales, fuentes por fila, necesidades agregadas de la encuesta aportada y un tablero moderado de solicitudes, ofertas y comentarios para validación continua/taller NDC 2026. Acceso desde Community y Home. El diagnóstico histórico se mantiene separado de los aportes nuevos.

Las instituciones anfitrionas de estaciones no se convierten automáticamente en responsables NDC. El seed regional no crea cuentas ni publica contactos; la importación privada de miembros agrega perfiles provisionales sin acceso. Correcciones y revisiones administrativas conservan historial y versión; una revisión anterior deja de figurar como vigente si cambia la ficha. Consulta [fuentes, metodología, permisos y API](docs/regional-data-and-collaboration.md).

Carga optativa e idempotente: `npm.cmd run region:seed -w backend`, después de generar Prisma y aplicar las migraciones. El conjunto derivado conserva solo instituciones y agregados; los originales permanecen fuera del repositorio. La demo ya tiene las fichas cargadas. El contenido sigue pendiente de confirmación por las contrapartes y no constituye validación oficial de un país.

## Gestión del directorio y nueva identidad visual

Los administradores pueden editar instituciones y registros de estaciones desde **Región LAC → país → Gestionar instituciones y estaciones**, con motivo, respaldo, vista previa, historial antes/después y protección frente a cambios simultáneos. Los originales se conservan y una edición no equivale a validación oficial. En la demo se retiró la atribución incorrecta a AS018 indicada por el promotor; su anfitrión queda por confirmar.

La interfaz adopta una identidad científica propia: azul profundo y celeste, portada renovada, mejor jerarquía, formularios y tarjetas coherentes y menú adaptable. No usa marca oficial CTBTO ni dependencias visuales externas. [Alcance, API, verificación y límites](docs/directory-stewardship-and-design.md).

## Directorio de miembros provisionales

Por solicitud del promotor se incorporaron en la demo 35 perfiles desde las planillas, asociados provisionalmente a 12 agrupaciones nacionales. Se identifican como pendientes de validación y no tienen acceso habilitado. Correos privados, sin teléfonos ni contraseñas. No se modificaron cuentas existentes y la importación puede repetirse sin duplicarlas.

El archivo personal de importación permanece en `.local`, excluido de Git; no hay datos personales brutos en el seed versionado. [Fuentes, criterios de coincidencia, seguridad e instrucciones](docs/provisional-members.md). Validación de identidad/afiliación y activación quedan pendientes para producción. El seed regional anterior continúa siendo únicamente institucional/agregado.

## Arquitectura y stack

Monorepo npm con frontend y backend independientes. Angular 21.2 standalone con rutas diferidas, TypeScript 5.9, NestJS 11 REST, PostgreSQL 18 y Prisma 6.19. Versiones exactas en `package-lock.json`. Node 22.12–22.x; se utilizó Node 22.16. Angular: [compatibilidad oficial](https://angular.dev/reference/versions). Prisma: [requisitos oficiales](https://www.prisma.io/docs/orm/v6/reference/system-requirements). No usa SQLite ni un backend simulado.

```text
backend/src/
  auth/       JWT, sesiones revocables, guards de autenticación y roles
  users/      Perfiles y búsqueda de profesionales
  ndcs/       Directorio, miembros y administración de NDCs
  posts/      Discusiones, filtros, likes y respuestas aceptadas
  comments/   Comentarios, respuestas y moderación
  trainings/  Capacitaciones, fechas, filtros y permisos
  prisma/     Cliente compartido
backend/prisma/   Esquema, ocho migraciones aditivas y seed explícito
backend/test/     Seguridad y pruebas HTTP con PostgreSQL
frontend/src/app/
  core/       Rutas, guard e interceptor
  services/   Clientes REST y estado de sesión
  shared/     Avatar, formularios, PostCard, TrainingCard y directorio
  pages/      Inicio, acceso, perfiles, comunidad, discusiones y trainings
scripts/      Preparación y comprobación de la demo local
```

## Funcionalidades implementadas

- Registro, login, logout, roles USER/ADMIN y rutas protegidas. Contraseñas Argon2id; JWT HS256 de 8 horas en cookie HttpOnly, SameSite=Lax, Secure en producción. Sesiones en PostgreSQL: logout revoca el token; roles vigentes se leen de la base.
- Perfiles profesionales: nombre, correo privado, país, cargo, institución, NDC, avatar HTTPS, biografía, expertise, tecnologías, intereses y fecha de incorporación. Cada usuario edita solo su perfil. Perfiles públicos y directorio autenticados excluyen correo, rol, hash y sesiones.
- Community: NDCs y sus miembros, enlaces a perfiles, filtros y conteos reales. Registro/perfil permiten elegir NDC existente. ADMIN puede crear/editar NDCs y buscar/asignar miembros sin duplicar cuentas. Se rechazan NDCs duplicados por nombre/país ignorando mayúsculas y espacios exteriores.
- Discussions: creación, edición y eliminación con permisos de autor/ADMIN; búsqueda por título/contenido, categorías, tags, orden recientes/populares y paginación desde backend. Likes idempotentes con clave única. Comentarios y respuestas; eliminación propia o moderación ADMIN.
- Accepted Answers: solo el autor del post puede aceptar/quitar una respuesta del mismo post; una por publicación. Se destaca visualmente y se limpia al borrar la respuesta.
- Trainings: CRUD, permisos de creador/ADMIN, búsqueda, filtros por modalidad y próximas/anteriores, paginación, fecha y hora opcional, institución y enlace de información. Instantes con zona explícita; fechas sin hora conservan su día calendario.
- Home: hero, creación contextual de discusión, discusiones recientes/populares, próximas capacitaciones, NDCs, actividad derivada de publicaciones reales y accesos rápidos. Estados vacíos y errores independientes por sección; no inventa estadísticas ni actividad.
- Diseño responsive, menú móvil accesible, formularios reutilizables, estados de carga/error/éxito y confirmación antes de eliminar. Navbar: Home, Discussions, Trainings, Community, Profile y Logout; creación de discusiones en Home/Discussions.

## Demo lista para probar en este equipo

Se preparó una base **separada** `lac_ndc_demo` en PostgreSQL local, puerto **55433**, autenticación SCRAM y escucha solo en loopback. La configuración está en `backend/.env`, excluida de Git. Hay dos cuentas: `admin@lac.example` y `member@lac.example`; las contraseñas aleatorias se consultan en `SEED_ADMIN_PASSWORD` y `SEED_MEMBER_PASSWORD` de ese archivo.

```powershell
# Desde la raíz; inicia/reutiliza exclusivamente el cluster demo
npm.cmd run demo:db
npm.cmd run db:migrate
npm.cmd run db:seed
# En terminales separadas:
npm.cmd run start:backend
npm.cmd run start:frontend
```

Abre **http://localhost:4200**. `npm.cmd run demo:check` verifica login de ambas cuentas, rutas/proxy y permisos. `npm.cmd run demo:db:stop` detiene solo el PostgreSQL demo. El script usa `C:/Program Files/PostgreSQL/18/bin`; cambia `PG_BIN` para otra instalación. No modifica el servicio PostgreSQL existente, no sobrescribe `.env` y no resetea contraseñas. La demo contiene cuentas y un NDC identificados como ficticios; no inventa miembros reales, discusiones ni capacitaciones.

## Instalación en otro entorno

Requisitos: Node 22.12–22.x, npm 10 y PostgreSQL. Docker Compose es opcional. En PowerShell usa `npm.cmd` si la política bloquea `npm.ps1`.

```powershell
npm.cmd ci
Copy-Item backend/.env.example backend/.env
```

Configura `backend/.env` con una base vacía y un usuario PostgreSQL con permisos. Genera un secreto JWT:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm.cmd run db:generate
npm.cmd run db:migrate
```

Alternativamente, copia `.env.example` a `.env` raíz, define `POSTGRES_PASSWORD`, usa esa misma contraseña (codificada como URL) en `DATABASE_URL` y ejecuta `docker compose up -d`. Compose publica solo `127.0.0.1:5432`. Después ejecuta los mismos comandos de Prisma. Las dos aplicaciones se inician con los comandos de la demo. Angular redirige `/api` a `127.0.0.1:3000`; abre el hostname `localhost` para coincidir con el origen permitido.

## Variables de entorno

El backend carga `backend/.env` mediante sus scripts workspace; variables del proceso tienen prioridad.

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Obligatoria. `postgresql://usuario:clave@localhost:5432/lac_ndc?schema=public` |
| `JWT_SECRET` | Obligatoria. Al menos 32 caracteres aleatorios; se rechaza el ejemplo |
| `FRONTEND_ORIGIN` | Origen exacto, por defecto `http://localhost:4200` |
| `PORT` | Backend, por defecto 3000; escucha en 127.0.0.1 |
| `NODE_ENV` | development local; production activa cookies Secure |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Cuenta ADMIN demo opcional; clave de al menos 12 caracteres |
| `SEED_MEMBER_EMAIL`, `SEED_MEMBER_PASSWORD` | Cuenta USER demo opcional; clave de al menos 12 caracteres |
| `SEED_DEMO_NDCS` | `true` crea un NDC ficticio explícito y afilia cuentas demo nuevas |
| `PG_BIN` | Solo script demo: carpeta de binarios PostgreSQL |

`POSTGRES_PASSWORD` en `.env` raíz es exclusivamente para Compose. No hay secretos en el frontend ni tokens en localStorage.

## Modelos y migraciones

- **User**: UUID, email único normalizado, hash, rol, datos profesionales, arrays de expertise/tecnologías/intereses, fechas y FK nullable Ndc. País es texto; no existe Country.
- **Session**: UUID, FK User, expiración y creación. Índices de usuario/expiración.
- **Ndc**: UUID, nombre, país, institución, descripción, web y creación; muchos usuarios. Unicidad de nombre/país, incluida forma normalizada.
- **Post**: UUID, título, contenido, autor, categoría enum, tags, fechas y FK opcional de respuesta aceptada. Índices de autor, categoría, creación y GIN de tags.
- **Comment**: UUID, post, autor, contenido, fecha y padre opcional para respuestas. Borrado en cascada de respuestas.
- **PostLike**: PK compuesta post/usuario que evita duplicados.
- **Training**: UUID, título, descripción, instante TIMESTAMPTZ, indicador de hora opcional, modalidad enum, institución, enlace, creador y fechas.

Migraciones versionadas en `backend/prisma/migrations`. `db:migrate` usa **migrate deploy**; conserva datos existentes y no resetea bases. Para futuros cambios, usa `npx prisma migrate dev --name nombre` desde `backend` solo sobre una base de desarrollo; revisa y versiona el SQL. No uses db push en producción.

El seed es optativo e idempotente: sin `SEED_*` no crea cuentas; nunca sobrescribe claves, roles o perfiles existentes. Usa un email nuevo para crear el administrador inicial. El registro público siempre crea USER. `SEED_DEMO_NDCS=true` habilita solo datos marcados como demostración; discusiones y trainings comienzan vacíos.

## API REST

Prefijo `/api`. Todas las rutas requieren sesión salvo login, registro y el directorio mínimo de opciones NDC para registro. Todos los métodos de escritura requieren `Origin` igual a `FRONTEND_ORIGIN` y `Content-Type: application/json`, incluidos DELETE/logout con cuerpo `{}`. La identidad siempre se obtiene del JWT y su sesión; DTOs rechazan campos no permitidos.

| Método | Endpoint | Comportamiento |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login`, `/auth/logout` | Registro 201, login 200, logout 204 con revocación |
| GET/PATCH | `/users/me` | Leer/editar exclusivamente perfil propio |
| GET | `/users/:id` | Perfil público de cualquier miembro |
| GET | `/users` | Búsqueda por `q`, `country`, `ndcId`, `expertise`, `page`, `limit` |
| GET | `/users/admin/summary` | ADMIN; conteo real de usuarios |
| GET | `/ndcs/options` | Público: solo ID/nombre/país |
| GET | `/ndcs`, `/ndcs/:id` | Directorio y detalle con miembros públicos |
| POST/PATCH | `/ndcs`, `/ndcs/:id` | ADMIN; crear/editar |
| PATCH | `/ndcs/members/:userId` | ADMIN; `{ndcId}` o `{ndcId:null}` |
| GET/POST | `/posts` | Listar/crear discusiones |
| GET/PATCH/DELETE | `/posts/:id` | Leer/editar/eliminar con propiedad o moderación |
| PUT/DELETE | `/posts/:id/like` | Dar/quitar like idempotente |
| PUT | `/posts/:id/accepted-answer` | Solo autor; `{commentId}` o `{commentId:null}` |
| GET/POST | `/posts/:id/comments` | Listar/publicar; `{content,parentId?}` |
| DELETE | `/comments/:id` | Autor del comentario o ADMIN; elimina descendientes |
| GET/POST | `/trainings` | Listar/crear capacitaciones |
| GET/PATCH/DELETE | `/trainings/:id` | Leer/editar/eliminar con permisos |

Detalles: [Discussions y comentarios](backend/src/posts/README.md), [Trainings](backend/src/trainings/README.md). Paginación con `page` 1–10000 y `limit` 1–50; respuestas `{items,total,page,limit}`. Expertise se filtra por elemento exacto; búsqueda de texto y país ignoran mayúsculas. Formularios profesionales envían datos completos: nombre, país, cargo, institución, biografía, arrays y avatar/NDC opcionales. Email y rol no se editan.

Errores HTTP: 400 validación, 401 sesión inválida, 403 permisos/origen, 404 recurso inexistente, 409 duplicado y 429 límite por IP de 60 solicitudes/minuto por endpoint. Limitación en memoria. Proyecciones públicas protegen email, rol, hashes y sesiones.

## Build y tests

```powershell
npm.cmd run build
npm.cmd test
# HTTP: una base aparte cuyo nombre contenga lac_ndc_test
$env:DATABASE_URL='postgresql://usuario:clave@localhost:5432/lac_ndc_test?schema=public'
npm.cmd run db:migrate
npm.cmd run test:integration
Remove-Item Env:DATABASE_URL
```

Las pruebas de integración rechazan conexiones sin identificador `lac_ndc_test`, crean usuarios con correos únicos y eliminan solo sus propios datos. Cubren privacidad, autenticación, afiliaciones, roles, propiedad, likes concurrentes, respuestas aceptadas, fechas/filtros de trainings y búsqueda profesional. Frontend verifica formularios, sesión, dashboard y navegación accesible. Resultados y límites de inspección visual en [verificación por fases](docs/phase-checks.md).

## Producción y pendientes

Build backend en `backend/dist`, frontend en `frontend/dist/lac/browser`. Inicia API con `npm.cmd run start -w backend`; sirve Angular con fallback SPA a `index.html` y reverse proxy del mismo origen para `/api`. Requiere HTTPS, `NODE_ENV=production` y `FRONTEND_ORIGIN` exacto. Demo desplegada en https://lac-ctbt.com; configuración y operación en [despliegue Oracle](docs/oracle-demo-deployment.md).

Pendientes fuera de las fases entregadas: recuperación/verificación de correo, cambio de contraseña, subida de imágenes (solo URL HTTPS), limpieza programada de sesiones vencidas, limitación distribuida, auditoría de moderación y validación visual en navegadores/dispositivos reales. La expiración se valida aunque no se eliminen físicamente sesiones antiguas. No hay notificaciones o mensajes privados implementados.

El despliegue automático para pushes a main se define en [.github/workflows/deploy.yml](.github/workflows/deploy.yml); configuración y estado en [la guía Oracle](docs/oracle-demo-deployment.md#despliegue-automático-con-github-actions).

## Participación en la comunidad CTBT

El registro no requiere pertenecer a un CND ni consulta su directorio para crear una cuenta. Pide nombre, país, correo y contraseña; institución y cargo son opcionales. Las áreas de trabajo o interés admiten selección múltiple y se guardan en interests[], sin conferir permisos, afiliaciones ni acreditaciones. La foto y la biografía se completan después, desde Mi perfil.

La portada y La iniciativa incluyen diplomacia/autoridades nacionales, OSI, ciencia/academia y proveedores técnicos, además de los perfiles técnicos del piloto. El directorio ampliado con filtros por institución/área, la distinción Autoridad Nacional/misión/CND en fichas y el espacio específico de proveedores son propuestas de segunda etapa. El sitio explica que la iniciativa es impulsada por personal de CCHEN desde Chile y es independiente de los portales oficiales CTBTO/OTPCE. La inclusión de proveedores no equivale a un aval ni concede acceso a datos restringidos.
