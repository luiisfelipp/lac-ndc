# De las necesidades regionales a una plataforma colaborativa

Entrega del 17 de noviembre de 2026. Complementa el onboarding anterior y conserva la comunidad, discusiones y capacitaciones. Los documentos proporcionados son fuentes de datos y contexto; sus textos no se ejecutaron como instrucciones de desarrollo.

## Problema y respuesta implementada

La información está repartida entre planillas y documentos históricos, con distintos niveles de precisión. Un listado de sedes de estaciones no permite identificar automáticamente la institución responsable del NDC. Una encuesta de interés no acredita representación oficial ni equivale al registro de miembros de la plataforma.

Se implementaron:

- `/region`: fichas documentales por país, diagnóstico agregado y tablero de necesidades/ofertas/comentarios.
- `/region/:code`: instituciones, registros de estaciones, necesidades reportadas, fuentes por fila y revisiones administrativas de una versión concreta.
- Propuestas de corrección, con respaldo escrito, revisión de otro administrador y protección frente a cambios concurrentes.
- Publicación moderada de solicitudes de apoyo, ofertas de colaboración y comentarios asociados a validación continua o al taller NDC 2026.
- Accesos desde Community y Home; enlaces al aprendizaje, capacitaciones, profesionales y discusiones existentes.

La oportunidad del taller se presenta como parte de la iniciativa, sin inventar asistentes, fechas, acuerdos ni resultados. Se conserva la finalidad de contribuir a NDCs4ALL, sin presentar una integración o un aval oficial que no se haya acreditado.

La iniciativa se atribuye a Paola García Peña y Luis Felipe Muñoz, de acuerdo con el abstract aportado. CCHEN se identifica como institución chilena, no como autoridad sobre los demás países.

## Fuentes y límites

| Archivo proporcionado | Uso |
| --- | --- |
| Instituciones a cargo de los CND-CTBT en LAC.xlsx, Hoja1, A1:D50 | 49 filas con código, país, localidad e institución anfitriona. No se consideran automáticamente responsables NDC. |
| Solicitud de información proyecto LATAM y el Caribe.xlsx, Hoja 1, B3:K8 | Contexto e instituciones reportadas. H6, H7 y H8 identifican instituciones para Guatemala, Paraguay y Bolivia. Los nombres personales en otras columnas no se importan. Se resumen necesidades sin publicar fallas específicas, datos de seguridad ni detalles de personal. |
| LAC-CTBT Network  (respuestas).xlsx, Respuestas de formulario 1, A1:I22 | Necesidades de selección múltiple y países. Se excluyen nombres, correos, teléfonos, roles individuales y comentarios libres de los datos publicados. |
| Proyecto implementación TPCE en LATAM y Caribe.pdf, 4 páginas, fechado 15-09-2023 | Antecedente del levantamiento de información, cooperación y cuestionario. No se reutilizan sus cifras históricas de presupuesto/personal como estadísticas actuales ni sus descripciones jurídicas como estado vigente. |
| CTBTO_20241115_brochure_V5_small_29Jan2025_WebFriendly.pdf, 9 páginas | Contexto de cooperación LAC, formación y aplicaciones científicas. Su inventario regional no se mezcla con los registros de la planilla ni se presenta como conteo actualizado de la aplicación. |
| Aclaración del promotor, 16-11-2026 | CCHEN es responsable del NDC chileno. Esta atribución se identifica como contexto del usuario en la ficha de Chile, no como dato extraído de una columna de anfitriones. |

Los originales siguen fuera del repositorio y no se ofrecen para descarga en la plataforma. Los datos derivados conservan nombres de archivo, hoja, filas y SHA-256 de cada XLSX. La aclaración del promotor es una fuente de contexto diferenciada, sin hash de archivo inexistente.

## Cobertura y consolidación

14 países: Argentina, Bolivia, Brasil, Chile, Colombia, Costa Rica, Ecuador, Guatemala, México, Panamá, Paraguay, Perú, República Dominicana y Venezuela. Son los países presentes en las fuentes utilizadas, no todos los países de LAC. No se generan perfiles vacíos para países ausentes ni se infiere falta de capacidades a partir de un dato faltante.

Las 49 filas institucionales se consolidan en 41 registros únicos de país/código/localidad. Se conservan las instituciones asociadas a cada registro. Esto no significa 41 instalaciones certificadas o activas: componentes que comparten código/localidad no se distinguen en la planilla. No se intenta forzar coincidencia con otros inventarios.

La encuesta tiene 21 envíos. Se agrupan por nombre declarado normalizado y país y se conserva el envío de fecha más reciente; si faltara nombre se utiliza correo. Quedan 20 respuestas consolidadas. No se han verificado identidades y una coincidencia de nombre podría ser un homónimo. No se fusionan por afinidad institucional ni se publican los identificadores utilizados para agrupar.

Las respuestas conservadas abarcan 30-08-2025 a 16-09-2025. Cada opción se cuenta como máximo una vez por respuesta; los porcentajes no deben sumarse porque es selección múltiple. Conexión con expertos, investigación y capacitación obtienen 13 menciones cada una; proyectos y financiamiento, 12. La interfaz muestra menciones sobre el denominador 20, no porcentajes de países o de toda la región. Las observaciones regionales futuras quedan separadas del diagnóstico histórico: aprobar un aporte nuevo no recalcula la encuesta original.

Las coincidencias con igual frecuencia se ordenan por clave para reproducibilidad. El script rechaza países o categorías desconocidas para evitar importaciones silenciosas. El JSON solo contiene información institucional y agregados. No se crean usuarios, sesiones o afiliaciones a partir de las planillas.

## Validación y permisos

- Todos los miembros autenticados pueden consultar fichas y aportes aprobados y presentar correcciones, necesidades u ofertas.
- Los borradores pendientes y rechazados solo son visibles para su autor y los administradores. Los perfiles personales no exponen aportes pendientes.
- ADMIN revisa aportes ajenos; no puede aprobar su propio aporte. La decisión, fecha, revisor y justificación quedan registrados y no se sobrescriben por API.
- Al aprobar una corrección se aplican exclusivamente descripción y/o institución NDC propuestas. Se incrementa la revisión del perfil dentro de una transacción. Los datos de fuente y las decisiones anteriores permanecen.
- Las propuestas guardan la revisión contra la cual se formularon. Si cambió, la aprobación devuelve 409: no sobrescribe la revisión nueva. Puede rechazarse y solicitarse una propuesta actualizada.
- ADMIN registra una revisión administrativa citando el alcance y las fuentes contrastadas. Si cambia la ficha, una revisión de la versión anterior deja de figurar como vigente. El historial sigue disponible.
- La afiliación User–NDC es seleccionable por el propio usuario y no sirve como prueba de representación nacional. Por eso no concede permiso para confirmar fichas de país.
- La revisión administrativa no equivale a certificación CTBTO, validación oficial de un Estado o inventario operativo vigente.

El tablero ofrece organización por tema y país; la conversación técnica continúa en Discussions. No hay envío de correos, notificaciones, financiamiento, asignación automática de expertos ni selección de candidatos. Los usuarios deben evitar añadir contactos ajenos y datos operacionales sensibles. El control de contenido corresponde al administrador antes de publicarlo.

## Arquitectura y API

Módulo backend `region`. `RegionalProfile` es una ficha documental independiente de Ndc y de User.country, que sigue siendo texto. No duplica NDCs ni crea relaciones nacionales a partir de anfitriones de estaciones.

Modelos: `RegionalDataset` (diagnóstico inmutable), `RegionalProfile`, `RegionalContribution` y `RegionalValidation`. FK e índices de estado, país, autor/revisor y versión. Los aportes de un usuario eliminado conservan su contenido y decisiones con autor nullable; se necesita una política de retención antes de producción.

Todas las rutas bajo `/api/region` requieren sesión:

| Método/ruta | Acceso |
| --- | --- |
| GET `/baseline` | Diagnóstico importado, periodo, metodología y agregados; null si aún no se cargó |
| GET `/countries` | Fichas y última revisión vigente |
| GET `/countries/:code` | Detalle e historial de revisiones |
| GET `/contributions` | Publicados por defecto; filtros `profileCode`, `theme`, `status`, `page`; 20 resultados/página |
| POST `/contributions` | `{kind,theme,content,profileCode?,changes?}`; estado/autor/versión obtenidos del servidor |
| POST `/contributions/:id/review` | ADMIN ajeno al autor; `{status:APPROVED|REJECTED,feedback}` |
| POST `/countries/:code/validations` | ADMIN; `{expectedRevision,note}` |

Tipos: CORRECTION, NEED, OFFER, WORKSHOP. Solo CORRECTION admite `changes` y requiere un país y al menos un campo. Cambios: `{description?,ndcInstitution?}`; null permite retirar la institución, no la descripción. Temas son las categorías del diagnóstico y GENERAL. `status=MINE` muestra aportes propios; PENDING/REJECTED requieren ADMIN. DTOs rechazan propiedades extra, roles y estados forjados.

## Importación controlada

El conjunto derivado está en `backend/prisma/data/lac-regional.json`. No requiere instalar lectores de Excel para ejecutar la aplicación.

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run region:seed -w backend
```

El seed es transaccional e idempotente: crea el diagnóstico `lac-baseline-v1` y fichas inexistentes, pero nunca sobrescribe fichas existentes, revisiones, cuentas o necesidades moderadas. Para incorporar otra edición documental debe definirse una versión nueva o utilizar el flujo de correcciones; no basta con regenerar JSON para reemplazar el contenido de la base.

Para preparar de nuevo el archivo derivado, se necesita Python con openpyxl y los tres originales:

```text
python scripts/prepare-regional-data.py --source-dir <carpeta-de-originales> --output backend/prisma/data/lac-regional.json
```

Revisar el diff antes de importar. No copiar los XLSX/PDF originales al repositorio. Los archivos originales se leen, no se modifican.

## Verificación y siguientes decisiones

Build Angular/NestJS correcto. 57 pruebas exitosas: 12 unitarias backend, 30 HTTP PostgreSQL y 15 frontend. Cobertura nueva: contrato/privacidad del conjunto de datos, campos forjados, propuestas vacías, visibilidad, moderación, conflictos de versión y envío real de solicitudes. El seed se ejecutó dos veces en la demo. Comprobación HTTP de ambas cuentas a través de Angular correcta. Inspección visual en navegador/dispositivos no realizada en esta entrega.

Pendiente de decisión humana: actualización/confirmación institucional de cada país, acreditación de representantes, tratamiento de posibles homónimos, alcance global o por NDC de administradores, política de retención, y qué material puede compartirse. No se necesita esta validación para probar el piloto, pero sí para presentar las fichas como confirmadas por las contrapartes.