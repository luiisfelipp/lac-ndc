# Trainings

Rutas autenticadas: `GET/POST /api/trainings` y `GET/PATCH/DELETE /api/trainings/:id`. Solo creador o ADMIN pueden editar/eliminar; el creador proviene del JWT y es inmutable.

POST/PATCH reciben `{title,description,startsAt,timeSpecified,mode,institution,registrationUrl?}`. `startsAt` es ISO 8601 estricto, con zona explícita cuando se especifica hora; PostgreSQL usa TIMESTAMPTZ. Fechas sin hora se normalizan a medianoche UTC y se muestran como fecha de calendario sin conversión local. Fechas sin hora del día UTC actual cuentan como próximas durante ese día; las que incluyen hora se comparan con el instante actual. Modalidades: ONLINE, ONSITE, HYBRID. Enlace opcional HTTP/HTTPS; nunca javascript.

GET admite `q` (título/descripción/institución), `period=upcoming|past|all`, `mode`, `page` y `limit`. Respuesta paginada con creador público y fechas de publicación/actualización. Orden cronológico para próximas y descendente para anteriores. Frontend informa la zona horaria local al introducir o consultar horas.
