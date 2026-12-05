# Verificación por fases

## Fase 1

Build Angular/NestJS y 15 pruebas exitosas: 5 unitarias backend, 4 frontend y 6 HTTP sobre PostgreSQL 18. Seed idempotente y arranque HTTP comprobados. Revisión visual pendiente por indisponibilidad del navegador automatizado.

## Fase 2

NDC, afiliación propia, directorio, detalle con miembros públicos y administración protegida por rol. Migración aditiva; usuarios existentes conservados sin afiliación inicial. Directorio mínimo público de opciones para registro, perfiles completos solo con sesión. Build de ambos proyectos correcto; 5 pruebas backend, 4 frontend y 9 HTTP exitosas. Pruebas agregadas para duplicados normalizados, afiliación inválida, privacidad y asignaciones administrativas. Demo PostgreSQL separada con contraseñas aleatorias y seed explícito.

## Fase 3

Build Angular/NestJS correcto; 24 pruebas exitosas (5 backend, 4 frontend, 15 HTTP). Discusiones con filtros reales/paginación, tags normalizados, comentarios y respuestas, likes idempotentes y aceptación exclusiva del autor. Verificados permisos de moderación, likes concurrentes sin duplicación, rechazo de comentarios/aceptaciones entre posts distintos y limpieza de la aceptación al eliminar respuestas. [API y modelos](../backend/src/posts/README.md).

## Fase 4

Build Angular/NestJS y tipado de seed/tests correctos; 28 pruebas exitosas (5 backend, 4 frontend, 19 HTTP). CRUD de capacitaciones con permisos de creador/ADMIN, validación de fechas/URLs y filtros por texto, modalidad y próximas/anteriores. Fechas con hora usan TIMESTAMPTZ y zona explícita; las fechas sin hora conservan su día calendario. [API y modelos](../backend/src/trainings/README.md).

## Extensión de onboarding — 16 de noviembre de 2026

Build Angular/NestJS y tipado de seed/tests correctos. Total actual: 47 pruebas exitosas (9 unitarias backend, 26 HTTP y 12 frontend). Las 12 pruebas nuevas cubren cálculo de vigencia, validación, permisos, prerequisitos, no autoaprobación, decisiones no sobrescribibles y envío real del formulario. Se repitieron las 5 HTTP de onboarding tras ajustar su limpieza de datos.

Migración aditiva aplicada en lac_ndc_test y lac_ndc_demo; sin reset de usuarios o contenido. Seed optativo de tres rutas piloto ejecutado dos veces sin cambios a rutas existentes. Sin dependencias nuevas. Se conserva la limitación de revisión visual: no se hizo inspección en navegador ni dispositivos reales en esta entrega. El seguimiento de vigencia no se presenta como medición validada de retención ni certificación.

[Fuentes, matriz propuesta, alcance y pendientes](onboarding-framework.md).
## Extensión de cooperación regional — 17 de noviembre de 2026

Build correcto; 57 pruebas exitosas (12 unitarias backend, 30 HTTP y 15 frontend). Se verificaron privacidad del diagnóstico, moderación, correcciones con control de versión, caducidad de revisión al cambiar una ficha y formularios. Migración aditiva aplicada en prueba/demo; seed repetido sin duplicación. Comprobación HTTP de ambas cuentas demo a través de Angular correcta. Revisión visual no realizada. [Fuentes y alcance](regional-data-and-collaboration.md).

## Gestión del directorio e identidad visual — 17 de noviembre de 2026

Build y tipos correctos; 65 pruebas exitosas (12 unitarias backend, 35 HTTP, 18 frontend). Comprobados permisos, historial y concurrencia de ediciones, preview y conflicto de versión. Migración aplicada en prueba/demo; corrección AS018 por API con respaldo; reinicio local para servir el tema actualizado. Inspección visual de navegador pendiente por falta de herramienta. [Detalles](directory-stewardship-and-design.md).

## Miembros provisionales y UTF-8 — 17 de noviembre de 2026

Build correcto; 73 pruebas exitosas (12 unitarias backend, 40 HTTP y 21 frontend). Importación demo: 35 perfiles y 12 agrupaciones; repetición sin altas. Comprobados aislamiento de acceso, privacidad, no sobrescritura, rollback y etiquetas provisionales. Contactos privados excluidos de Git; tildes y demo HTTP verificados. [Detalle](provisional-members.md).

## Demo Oracle - 18 de noviembre de 2026

Despliegue HTTPS en lac-ctbt.com, con PostgreSQL dedicado y servicio systemd junto al sitio existente. Build correcto; 12 pruebas unitarias backend y 21 frontend repetidas con éxito. Login de ambas cuentas, permisos, privacidad, datos y revocación verificados por HTTPS desde servidor y equipo local. Respaldo restaurado en base temporal y reinicio del servicio verificados. No se ejecutaron pruebas de carga ni inspección visual. [Operación y límites](oracle-demo-deployment.md).

## GitHub Actions - 23 de noviembre de 2026

Workflow para main y comprobaciones de pull requests; compilación separada de despliegue SSH restringido. Validación local: build y 33 pruebas de aplicación correctas, más seis comprobaciones de archivos de despliegue. Cuenta dedicada verificada: admite status y rechaza comandos arbitrarios. Configuración remota y publicación del código y fichas agregadas autorizadas explícitamente por el usuario. Contactos privados, secretos y respaldos excluidos de Git. El resultado de las pruebas HTTP y el despliegue automático se registra en GitHub Actions.

## Portada pública y navegación - 23 de noviembre de 2026

Inicio público con presentación de la iniciativa y recursos oficiales CTBTO; directorio, perfiles y funciones de participación conservan sus controles de sesión. La consulta inicial de sesión distingue al visitante de una petición privada fallida. Se conserva el destino solicitado para después del login y se evita que una consulta anterior sobrescriba una sesión recién iniciada.

Build Angular correcto y 32 pruebas frontend exitosas, incluidas rutas reales con interceptor y respuestas HTTP simuladas. Sin cambios en los permisos o endpoints backend y sin publicar personas o actividad interna en las páginas abiertas. Las fuentes externas de los recursos se comprobaron en las páginas oficiales de CTBTO. Sin inspección visual en navegador real en esta verificación local.

## Comunidad CTBT y registro inclusivo - 4 de diciembre de 2026

La marca pública pasa a LAC CTBT Community. Portada e iniciativa incluyen diplomacia/autoridades, OSI, ciencia/academia y proveedores; el onboarding técnico sigue identificado como primer caso de uso del prototipo. No se atribuyen nuevas rutas ni avales institucionales a esos ámbitos. Se amplía la información pública del TPCE y se distingue la iniciativa de los portales oficiales CTBTO/OTPCE.

Registro compacto sin selector ni consulta de CND, con institución y cargo opcionales, áreas de interés múltiples, contraseña de al menos 12 caracteres y control para mostrarla. Foto y biografía se completan después. Las pruebas incluyen alta diplomática y de proveedor sin CND, persistencia de intereses y permisos de miembro ordinario.

Carga real de foto en Mi perfil: compresión en el navegador, validación y normalización del raster en el servidor, eliminación de metadatos y almacenamiento acotado en ProfilePhoto. El endpoint de imagen requiere sesión; el perfil expone la URL autenticada, no los bytes. Una migración aditiva permite incluir las fotos en los respaldos existentes sin cambiar permisos del sistema operativo. Los avatares HTTPS anteriores se conservan hasta reemplazarlos y guardar otros datos no revierte una foto recién cargada.

Validación local: 16 pruebas unitarias backend, 45 frontend y 46 de integración HTTP correctas; seis pruebas del empaquetado de despliegue y compilación de ambas aplicaciones correctas. La migración se verificó en la base aislada de pruebas.

## Interfaz bilingüe y traducción local - 4 de diciembre de 2026

Selector Español / English persistente y accesible fuera del menú móvil. Catálogo local de la interfaz en páginas públicas, formularios, comunidad, región y onboarding; los identificadores, nombres, afiliaciones y valores editables conservan su contenido original. El pipe mantiene el escape de HTML de Angular y evita modificar manualmente el DOM.

Traducción automática opcional de prosa mediante Translator del navegador, con detección local de idioma cuando esté disponible, descarga indicada y recuperación del original. La ausencia o fallo de la API conserva la interfaz bilingüe y el contenido original; no requiere claves ni capacidad adicional del servidor y no envía texto a servicios externos. Pruebas con plataforma simulada cubren persistencia, navegación, formularios intactos, accesibilidad, fallo de descarga, cambios de idioma durante la inicialización, escape de HTML y eliminación de caché al salir. La ejecución real del modelo depende de un navegador compatible y no se ha comprobado en este entorno.

Validación local: 59 pruebas frontend correctas y compilación Angular correcta. La herramienta de navegador no estuvo disponible para inspección visual ni ejecución del traductor nativo; su integración se verifica con una plataforma simulada y la comprobación del sitio publicado se realiza por HTTPS.

Las pruebas de los componentes reales de discusión verifican títulos, publicaciones, respuestas, retorno al original y conservación del borrador sin enviar. No se alteran nombres de autores.

## Activación administrativa de perfiles provisionales - 5 de diciembre de 2026

Registro de correo importado con respuesta 202 y estado pendiente sin sesión. El perfil original no se sustituye ni se duplica. Panel de activaciones exclusivo de ADMIN, con comparación de identidad declarada/original y confirmación de verificación antes de aprobar. La activación conserva ID, afiliaciones y procedencia, habilita únicamente USER y registra la revisión; rechazo y nueva solicitud disponibles. Mensajes específicos de cuenta existente, solicitud pendiente y acceso bloqueado, en español e inglés. La verificación de identidad corresponde al administrador; no se prometen avisos por email.

Pruebas HTTP cubren solicitud sin cookie, bloqueo de login, permisos de lectura y revisión, conservación de identidad, credenciales no expuestas, aprobación, revisión repetida, rechazo/reenvío y competencia entre solicitudes simultáneas sin sobrescribir la contraseña ganadora.

Validación local: 16 pruebas unitarias backend y 50 de integración HTTP correctas; 62 pruebas frontend y la comprobación adicional de entrada directa al panel (nueve pruebas de navegación) correctas. Compilación de ambas aplicaciones correcta. No se crea ni aprueba ninguna solicitud real durante la validación.
