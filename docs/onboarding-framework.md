# Onboarding por función técnica — propuesta piloto

Revisión de fuentes públicas: 16 de noviembre de 2026. Este documento diferencia hechos documentados y decisiones locales de diseño. No es un currículo oficial CTBTO ni autorización para operar equipos.

## Diagnóstico del repositorio

La base implementada reúne perfiles, NDCs, discusiones y capacitaciones. Eso facilita intercambio, pero no representa una secuencia de aprendizaje, ni distingue asistencia, práctica, aprobación y vigencia. El abstract requiere convertir esa comunidad en soporte de un proceso de incorporación profesional.

Se agrega un módulo independiente `onboarding`, conservando las funciones comunitarias. Los perfiles técnicos NDC_ANALYST, STATION_OPERATOR y STATION_MANAGER son destinos de rutas, NO permisos de acceso. USER/ADMIN siguen siendo roles de seguridad.

CCHEN es la institución chilena responsable del NDC en Chile según la definición del promotor del proyecto. No es autoridad curricular ni administradora automática de otros NDCs. Ninguna autorización se concede por institución o país. El administrador del software revisa competencias, según lo confirmado por el promotor.

## Fuentes oficiales y aplicación al diseño

| Fuente | Hallazgo y uso |
| --- | --- |
| [Capacity Building and Training](https://www.ctbto.org/news-and-events/capacity-building-and-training) | El programa incluye fundamentos del régimen de verificación, tecnologías IMS, trabajo del analista y herramientas. Se utiliza como referencia para una base común; no para afirmar que nuestra secuencia sea obligatoria. |
| [KTP](https://ktp.ctbto.org/) | Ofrece recursos abiertos y actividades sujetas a nominación. La plataforma local enlaza recursos y muestra condiciones de acceso; no concede acceso a CTBTO ni importa automáticamente sus resultados. |
| [Knowledge and Training Portal — descripción institucional](https://www.ctbto.org/resources/for-researchers-experts/knowledge-and-training-portal) | Justifica complementar la formación técnica con recursos de aprendizaje. El módulo no reemplaza KTP. |
| [Curso avanzado de analistas waveform](https://www.ctbto.org/node/9411) | Tiene prerrequisitos de formación básica e incluye práctica, análisis y herramientas. Motiva el control de progresión; los prerrequisitos de los cursos oficiales siguen siendo externos y no se satisfacen solo al aprobar un hito local. |
| [Portal de aplicaciones](https://access.ctbto.org/portal/index.html) | Distingue servicios de datos, estado de estaciones y reporte de incidentes. Se enlazan referencias; el acceso operacional requiere autorización independiente. |
| [Recursos KTP para gestores](https://ktp.ctbto.org/course/index.php?categoryid=50) | La descripción de formación para gestores bajo contratos PCA aborda planificación, presupuesto y adquisiciones. Ese alcance contractual no se generaliza a todas las estaciones. |

No se han accedido contenidos privados, credenciales, imágenes de máquinas virtuales ni enlaces de descarga temporales. Las descripciones públicas no proporcionan por sí solas una matriz completa ni procedimientos vigentes para cada equipo.

## Matriz inicial propuesta, no oficial

| Etapa | Analista NDC | Operador de estación | Gestor de estación |
| --- | --- | --- | --- |
| Fundamentos | Funciones CTBT/IMS/IDC/NDC | Contexto y responsabilidades de estación | Contexto y responsabilidades institucionales |
| Herramientas | Preparación del entorno NIAB y acceso autorizado a datos/productos | Identificación de servicios de estado y reporte | Recursos, responsables y planificación |
| Rutina supervisada | Ejercicio de análisis acordado con responsable técnico | Práctica definida por procedimiento/equipo específico | Escenario de planificación y límites de autorización contractual |
| Integración avanzada | Caso ambiguo, incertidumbre y escalamiento | Incidente simulado y relevo | Continuidad, relevo y seguimiento de competencias |

En los pilotos las evidencias son síntesis de ejercicios acordados con responsables técnicos, no instrucciones operacionales ejecutables. Para convertirlos en entrenamiento real hay que separar waveform/radionúclidos y cada tecnología/fabricante según necesidad. WebNDC es mencionado por el abstract; la selección del servicio y versión vigentes debe confirmarse con el responsable técnico, sin asumir equivalencia con todos los portales actuales.

## Flujo implementado

1. Administrador carga propuestas piloto o crea una ruta con objetivos, evidencias, fuentes y condiciones de acceso.
2. Participante se incorpora a una ruta; administrador también puede asignarla a un usuario existente.
3. El servidor habilita hitos en orden. Una lectura o un envío no se contabiliza como aprobación.
4. Participante presenta una síntesis de evidencia propia. Solo él y los administradores pueden leerla.
5. Administrador aprueba o solicita correcciones con observación obligatoria. No puede revisar su propia evidencia.
6. Cada envío queda registrado. Una decisión revisada no puede sobrescribirse. Rechazos permiten nuevo envío.
7. Si la ruta define días de reevaluación, se calcula su vencimiento desde la aprobación más reciente. El historial permanece; aprobación histórica y vigencia se muestran por separado. Un hito anterior vencido impide enviar evidencias de hitos posteriores.
8. Cambios curriculares requieren nueva ruta/versionado; no se alteran objetivos de inscritos existentes. La interfaz administrativa permite crear esas nuevas versiones.

Las propuestas piloto no fijan periodicidad porque aún no existe una matriz validada. Cada nueva ruta puede definirla por hito. Fechas de revisión y evidencias permiten seguimiento de retención, pero NO demuestran por sí mismas retención cognitiva ni habilitación operativa. Faltan instrumentos de evaluación práctica y rúbricas validadas para medirla.

Una aprobación anterior se conserva durante una nueva revisión; su vigencia temporal se calcula con la última aprobación. No hay revocación administrativa de aprobaciones históricas en este MVP. El panel administrativo tiene alcance global y no delegación por NDC; esa política debe definirse antes de un despliegue regional.

## API y modelos

Prefijo `/api/onboarding`, sesión requerida:

- `GET /paths`: catálogo de rutas e hitos, autenticado.
- `POST /paths`: ADMIN; `{slug,title,description,technicalRole,steps}`. Cada hito incluye `{title,objective,evidencePrompt,resourceUrl,accessNote,reviewDays?}`. Orden determinado por el array; máximo 30 hitos. No hay actualización/eliminación de rutas por API.
- `GET /enrollments`: inscripciones propias, evidencias, revisiones y progreso calculado.
- `POST /enrollments`: `{pathId,userId?}`; usuario normal solo se inscribe a sí mismo; ADMIN puede asignar terceros. Idempotente por usuario/ruta.
- `GET /team`: ADMIN; inscripciones/progreso/evidencias del equipo.
- `POST /enrollments/:id/evidence`: solo participante; `{stepId,evidence}`. Verifica pertenencia, prerrequisitos, vigencia y ausencia de envío pendiente.
- `POST /evidence/:id/review`: ADMIN diferente del participante; `{status:APPROVED|REJECTED,feedback}`. Decisión única, con revisor y fecha del servidor.

Modelos `LearningPath`, `LearningStep`, `LearningEnrollment`, `LearningEvidence`; enums técnicos y de estado. FK, unicidad usuario/ruta, orden por ruta y un índice parcial que impide pendientes duplicados. Transacciones con bloqueo de inscripción serializan envíos y revisiones. Solo se persiste texto; no hay subida de archivos, ejecución de procedimientos ni conexión a herramientas de estación.

## Instalación

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run onboarding:seed -w backend
```

El seed de onboarding es optativo e idempotente: crea tres rutas piloto v1 sin modificar usuarios, rutas existentes o progresos. No ejecuta el seed de cuentas demo. Abre `/onboarding` con sesión. No hay dependencias nuevas ni credenciales CTBTO requeridas para esta funcionalidad local.

## Lo que necesita validación antes de uso operativo

- Prioridad del piloto y especialidad: waveform, radionúclidos, tecnología y equipos de estación.
- Revisión técnica de la matriz propuesta y de las evidencias que el administrador considerará suficientes.
- Procedimientos y ejercicios autorizados para referenciar; no enviar credenciales ni documentación restringida sin permiso para incorporarla.
- Criterios de aprobación, intervalos de reevaluación y tratamiento de un fallo de reevaluación.
- Alcance de los administradores: global o por institución/NDC; política de conservación de evidencias y privacidad.
- Si se requiere integración con KTP/SSO, autorización y especificaciones oficiales de integración. No se ha supuesto una API disponible.

Pendientes: rúbricas/cuestionarios puntuados, automatización de recordatorios, exportaciones, revocación formal, supervisores por NDC, integración KTP, evidencias de archivo y ensayos de usabilidad. No se presentan como implementados ni como requisitos oficiales de CTBTO.