# Verificación por fases

## Fase 1

Build Angular/NestJS y 15 pruebas exitosas: 5 unitarias backend, 4 frontend y 6 HTTP sobre PostgreSQL 18. Seed idempotente y arranque HTTP comprobados. Revisión visual pendiente por indisponibilidad del navegador automatizado.

## Fase 2

NDC, afiliación propia, directorio, detalle con miembros públicos y administración protegida por rol. Migración aditiva; usuarios existentes conservados sin afiliación inicial. Directorio mínimo público de opciones para registro, perfiles completos solo con sesión. Build de ambos proyectos correcto; 5 pruebas backend, 4 frontend y 9 HTTP exitosas. Pruebas agregadas para duplicados normalizados, afiliación inválida, privacidad y asignaciones administrativas. Demo PostgreSQL separada con contraseñas aleatorias y seed explícito.

## Fase 3

Build Angular/NestJS correcto; 24 pruebas exitosas (5 backend, 4 frontend, 15 HTTP). Discusiones con filtros reales/paginación, tags normalizados, comentarios y respuestas, likes idempotentes y aceptación exclusiva del autor. Verificados permisos de moderación, likes concurrentes sin duplicación, rechazo de comentarios/aceptaciones entre posts distintos y limpieza de la aceptación al eliminar respuestas. [API y modelos](../backend/src/posts/README.md).

## Fase 4

Build Angular/NestJS y tipado de seed/tests correctos; 28 pruebas exitosas (5 backend, 4 frontend, 19 HTTP). CRUD de capacitaciones con permisos de creador/ADMIN, validación de fechas/URLs y filtros por texto, modalidad y próximas/anteriores. Fechas con hora usan TIMESTAMPTZ y zona explícita; las fechas sin hora conservan su día calendario. [API y modelos](../backend/src/trainings/README.md).
