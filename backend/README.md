# Backend LAC

NestJS REST: módulos auth, users, ndcs, posts, comments, trainings y prisma. PostgreSQL es la única base principal. Ocho migraciones aditivas y seed explícito en prisma/.

Desde la raíz:

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run start:backend
npm.cmd run test -w backend
```

Configura backend/.env desde .env.example, o utiliza la demo preparada. Servidor en 127.0.0.1:3000, prefijo /api. Desarrollo con ts-node y metadata de decoradores; build TypeScript; producción con `npm.cmd run start -w backend`.

JWT en cookie HttpOnly, sesión revocable y roles consultados en PostgreSQL. Guards, DTOs y allowlists protegen identidad, roles y propiedad. ADMIN modera contenido y gestiona NDCs; no puede editar perfiles ajenos ni aceptar respuestas de posts ajenos. Cada usuario puede cambiar su propia afiliación; ADMIN puede asignar miembros mediante el endpoint específico.

Consulta [README principal](../README.md) para instalación, modelos, endpoints, variables, seed y pruebas. Detalles de [Discussions](src/posts/README.md) y [Trainings](src/trainings/README.md). Integración exige una base dedicada lac_ndc_test; nunca utiliza automáticamente la demo o una base productiva.

Onboarding: módulo onboarding, rutas técnicas versionadas, evidencias y decisiones del administrador. Consulta [marco/API](../docs/onboarding-framework.md). Carga optativa: npm.cmd run onboarding:seed -w backend.

Módulo region: fichas documentales, diagnóstico agregado, aportes moderados y revisiones administrativas versionadas. Carga optativa: npm.cmd run region:seed -w backend. [Fuentes/API](../docs/regional-data-and-collaboration.md).

Edición institucional: PATCH /api/region/countries/:code (ADMIN), con versión esperada, respaldo y snapshots transaccionales en RegionalProfileChange. [Documentación](../docs/directory-stewardship-and-design.md).

Importación privada de miembros: npm.cmd run members:seed -w backend. Datos en .local, credenciales ausentes y login/JWT bloqueados mientras isProvisional=true. [Alcance y validación pendiente](../docs/provisional-members.md).

## Fotos de perfil

La migración 202612040001_profile_photos añade una foto raster por usuario (BYTEA, máximo 64 KiB, eliminación en cascada). POST /api/users/me/photo recibe imageBase64 en JSON, exige sesión y el origen permitido y fija la propiedad al usuario de la sesión. GET /api/users/:id/photo exige sesión y entrega JPEG con caché privada/no-store. sharp verifica dimensiones y formato, elimina metadatos y normaliza a un máximo de 512 px. Las fotos no se incluyen en las respuestas JSON de perfiles. La conexión existente a PostgreSQL y sus copias ya incluyen este contenido; no requiere carpetas persistentes ni cambios en Nginx o systemd.

## Activación de perfiles importados

El registro con un correo de un perfil provisional crea una `RegistrationRequest` pendiente y responde HTTP 202 sin emitir cookie ni modificar el perfil importado. La contraseña se guarda con Argon2 exclusivamente en la solicitud hasta la aprobación. Repetir un registro pendiente devuelve 409 sin sustituir esa contraseña. Una cuenta activa duplicada informa que se debe iniciar sesión. Los correos nuevos mantienen el registro habitual.

Un ADMIN revisa `/admin/registrations` en la web. Los endpoints `/api/admin/registrations`, `/:id/approve` y `/:id/reject` verifican sesión y rol. Debe contrastar la identidad por un canal institucional: esta versión no envía correos ni verifica automáticamente la titularidad del buzón. La aprobación conserva el ID, procedencia, afiliaciones y datos profesionales originales; habilita rol USER y registra administrador/fecha. No acredita representación institucional. La persona puede editar su perfil al acceder. Se elimina el hash de la solicitud al aprobar o rechazar y se invalidan sesiones previas al activar. El rechazo permite volver a solicitar el registro. Las importaciones posteriores omiten identidades existentes.
