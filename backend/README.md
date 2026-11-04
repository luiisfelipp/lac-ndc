# Backend LAC

NestJS REST: módulos auth, users, ndcs, posts, comments, trainings y prisma. PostgreSQL es la única base principal. Cuatro migraciones aditivas y seed explícito en prisma/.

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
