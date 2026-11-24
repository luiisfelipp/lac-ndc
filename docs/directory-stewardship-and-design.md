# Gestión de calidad del directorio y diseño LAC

Entrega del 17 de noviembre de 2026. Complementa las fichas documentales regionales existentes; no reemplaza sus fuentes originales.

## Problema resuelto

Las planillas pueden contener anfitriones o instituciones incorrectos. Hasta esta entrega la interfaz solo permitía proponer cambios de descripción e institución NDC, por lo que corregir registros de estaciones exigía intervenir directamente en la base. Además, la versión compilada del backend y el servidor Angular podían seguir sirviendo código/configuración anteriores.

## Edición desde la plataforma

Con una cuenta ADMIN: **Región LAC → país → Gestionar instituciones y estaciones**.

Permite modificar descripción, responsable NDC, lista de instituciones y registros de estaciones (código, localidad e instituciones anfitrionas). Un anfitrión vacío se muestra como **Institución anfitriona por confirmar**; no se elimina el registro de estación ni se inventa un reemplazo.

La edición exige motivo, fuente o confirmación y una vista previa antes/después. Al confirmar:

1. Backend comprueba ADMIN a partir de la sesión JWT, DTOs y versión esperada.
2. Se rechazan campos adicionales, estaciones duplicadas, ediciones vacías y versiones obsoletas.
3. Ficha y registro histórico se escriben en una única transacción.
4. La revisión se incrementa; las validaciones anteriores dejan de aparecer como vigentes.
5. El historial conserva la identidad del administrador, fecha, motivo, respaldo y valores antes/después.

Los miembros normales conservan el flujo de propuestas y revisión por otro administrador. Las correcciones aprobadas por ese flujo también generan historial desde esta entrega. La edición directa es una facultad administrativa distinta: no convierte automáticamente la ficha en validada por un país ni altera la regla que impide aprobar aportes propios.

Las fuentes importadas no se sobrescriben. Los registros anteriores a la incorporación de esta tabla no adquieren retrospectivamente snapshots que no se conservaron. El historial completo de cambios posteriores se consulta en la propia ficha, sin exponer correos o contraseñas de los administradores.

## API y datos

Nuevo endpoint: `PATCH /api/region/countries/:code`, solo ADMIN.

Cuerpo: `expectedRevision`, `reason`, `sourceNote` y uno o más de `description`, `ndcInstitution`, `institutions`, `facilities`. Los campos de ficha son opcionales; `ndcInstitution:null` permite retirar una atribución. Listas vacías permiten dejar información por confirmar. Cada estación recibe `{code,location,hostingInstitutions}`. Se conserva el código/localidad para distinguir la retirada de un anfitrión de la retirada del registro.

Los códigos se normalizan a mayúsculas. Un par código/localidad repetido se rechaza ignorando mayúsculas de localidad. Motivo y respaldo requieren al menos 10 caracteres. No hay endpoints para modificar o borrar historial.

Modelo nuevo: `RegionalProfileChange`, con FK a ficha y actor, snapshots JSON de cuatro campos editables, motivo, respaldo, fecha y unicidad por país/revisión. Actor nullable si se elimina su usuario. Migración aditiva `202611170002_directory_change_history`; no resetea datos. `GET /api/region/countries/:code` incluye `changeHistory` con autor público (ID/nombre).

## Caso AS018

En la base local de demostración se retiró la atribución de Universidad de California a AS018 siguiendo la aclaración del promotor en la conversación del 17-11-2026. No se asignó otra institución sin confirmación. La lista de instituciones derivada se ajustó al dejar de existir esa asociación en otros registros. Chile quedó en revisión 2, con antes/después y respaldo visibles.

Esta corrección se aplicó mediante la API autenticada; el XLSX y el diagnóstico histórico permanecen intactos. El seed idempotente no revierte las ediciones de la base. Una instalación nueva que cargue el conjunto documental original debe revisar sus atribuciones por este mismo flujo; los cambios hechos en una base no se copian por editar el JSON histórico ni por volver a ejecutar el seed.

## Identidad visual

Referencia editorial: https://www.ctbto.org/ (consultada el 17-11-2026). Se desarrolló una identidad propia de comunidad científica, sin utilizar el logotipo ni presentarse como red oficial de CTBTO.

- Azul profundo, azul de enlace, acentos celestes y fondos claros.
- Portada con gráfica vectorial conceptual y accesos reales a aprendizaje, comunidad y región. La gráfica no representa estaciones, telemetría ni datos operacionales.
- Marca LAC propia, navegación activa y acceso directo a Región LAC.
- Tarjetas, formularios, estados y comparaciones con jerarquía y espaciado coherentes.
- Menú adaptable, foco visible y respeto a `prefers-reduced-motion`.
- Fuentes del sistema y recursos locales: sin dependencias nuevas ni solicitudes externas para tipografía o imágenes.

Tema centralizado en `frontend/src/theme.css`. Los componentes conservan rutas y comportamiento. La creación de discusiones sigue siendo contextual en Home/Discussions.

Contrastes calculados de la paleta principal: texto sobre fondo 12,28:1; texto secundario sobre blanco 5,30:1; botón principal 5,72:1; texto de portada 9,45:1. Son comprobaciones numéricas de esos pares, no una auditoría de accesibilidad completa.

## Verificación

Build Angular y NestJS correctos; tipado de scripts/tests correcto. 65 pruebas exitosas: 12 unitarias backend, 35 HTTP con PostgreSQL y 18 frontend. Pruebas nuevas: permisos, campos forjados, snapshots, ausencia de reemplazo inventado, conflictos concurrentes, vista previa y conservación del borrador ante conflicto.

Migración aplicada en test/demo. Backend y Angular locales reiniciados para activar cliente, código y estilos. Se comprueba por HTTP que el CSS servido incluye el nuevo tema y que las dos cuentas demo pueden usar rutas/proxy con sus permisos.

La herramienta de inspección de navegador no estuvo disponible en esta entrega. No se afirma haber verificado capturas, diseño visual en dispositivo real o navegación por lector de pantalla. Esas revisiones siguen pendientes; build, pruebas funcionales, contraste de pares y entrega de estilos sí fueron comprobados.