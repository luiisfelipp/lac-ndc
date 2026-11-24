# Miembros provisionales y corrección de codificación

Entrega del 17 de noviembre de 2026, por solicitud expresa del promotor de incorporar a las personas de los adjuntos y validar la información antes del despliegue.

## Resultado de la importación local

35 perfiles provisionales en 12 agrupaciones nacionales. Se utilizaron las personas de `LAC-CTBT Network  (respuestas).xlsx` y de las columnas de responsables/operadores/contacto NDC de `Solicitud de información proyecto LATAM y el Caribe.xlsx`.

La encuesta se procesa cronológicamente; se consolidan coincidencias de nombre y país y se conserva la institución/correo de la respuesta más reciente. Los vínculos e intereses declarados conservan su carácter de declaración, sin convertirlos en competencias acreditadas o permisos.

Se agregaron personas mencionadas en la segunda planilla, separando listas y códigos de estación. Se omitieron campos institucionales que no son personas, notas operacionales y teléfonos. Dos coincidencias de nombres abreviados se agruparon como candidatas; los nombres alternativos y referencias originales permanecen en la procedencia privada para revisión. No se consideran identidades verificadas.

No se ampliaron nombres incompletos, inventaron cargos ni fabricaron correos. Las personas sin correo conservan email null. Los registros tienen rol USER, contraseña null e isProvisional=true. Se muestran en Community, detalle NDC y perfiles individuales, identificados como provisionales. La fecha de importación se muestra como incorporación del registro, no como fecha de participación efectiva en la comunidad.

## Afiliación nacional propuesta

Si existe exactamente un NDC para el país se reutiliza; si no hay una asociación inequívoca se crea una agrupación marcada como provisional, identificada por país y no como autoridad acreditada. Se utilizan instituciones NDC reportadas en las fichas cuando están disponibles; en otro caso se muestra responsable por confirmar.

La inclusión de diplomáticos, investigadores, estudiantes u operadores en la comunidad nacional no afirma que trabajen para la institución responsable del NDC. La institución declarada por la persona se conserva separadamente de la institución del grupo. Las afiliaciones y las agrupaciones requieren revisión antes de presentarse como oficiales.

## Seguridad y privacidad

- El login rechaza perfiles provisionales, incluso si accidentalmente se les asigna un hash válido.
- AuthGuard también rechaza sesiones/JWT asociados a perfiles provisionales.
- Perfil propio y registro público no permiten modificar isProvisional, importKey o procedencia ni reclamar un registro importado.
- Los perfiles autenticados públicos muestran el estado provisional, nombre, institución y demás datos profesionales. Nunca incluyen email, contraseña, claves de importación o referencias privadas.
- No se enviaron invitaciones, contraseñas, notificaciones o mensajes a las personas importadas.
- Las cuentas existentes identificadas por correo, clave de importación o nombre/país se omiten; no se cambian sus credenciales, permisos o afiliaciones.
- La importación es transaccional e idempotente. Repetirla no crea perfiles/NDCs duplicados ni restaura campos editados posteriormente.

La activación de cuentas y validación de identidad/afiliación para producción quedan pendientes de un flujo administrativo seguro. El sistema no ofrece autoactivación ni comprobación de representación oficial a partir de la planilla. Un correo ya reservado por un perfil provisional no se puede registrar como otra cuenta para tomar su identidad.

## Preparación y ejecución

Los datos personales no están en los archivos versionados. El script de lectura genera un JSON privado dentro de `.local`, excluido de Git. La base de demostración recibió los perfiles solicitados; el segundo pase produjo 0 altas y 35 omisiones por coincidencia.

```text
python scripts/prepare-provisional-members.py --source-dir <carpeta-de-los-XLSX>
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run members:seed -w backend
```

El lector requiere Python y openpyxl. El importador Node no necesita lectores Excel y usa `.local/provisional-members.json` por defecto. MEMBER_IMPORT_FILE permite indicar otra ruta absoluta, pero debe permanecer dentro de `.local`. No subir ese JSON, los originales ni respaldos de la base a Git. Para producción deben trasladarse por un canal autorizado y mantenerse bajo la política de privacidad del proyecto.

Migración aditiva `202611170003_provisional_members`: email/passwordHash nullable exclusivamente para soportar registros sin acceso; flags y claves de importación en User/Ndc y procedencia privada en User. Las cuentas ya existentes conservan sus credenciales y no se marcan como provisionales.

## Tildes y codificación

Se corrigieron Región, región, discusión, Países, colaboración, Institución y separadores/símbolos dañados en navegación, portada y perfiles. Los archivos se guardaron en UTF-8. La causa observada fue el paso de textos Unicode a procesos nativos mediante una tubería PowerShell con codificación no UTF-8; las escrituras se hicieron directamente en UTF-8 para evitar repetir el problema. No se reemplazan indiscriminadamente los signos de interrogación de TypeScript o de URLs.

## Verificación

Build Angular/NestJS correcto; 73 pruebas exitosas (12 unitarias backend, 40 HTTP PostgreSQL y 21 frontend). Casos nuevos: importación idempotente, protección de cuentas activas, rechazo de login/sesiones provisionales, privacidad, email ausente, rollback y etiquetas de membresía sin validar.

Comprobación HTTP de ambas cuentas demo correcta. El archivo privado fue verificado como ignorado por Git y se escanearon los textos de la interfaz para detectar las secuencias dañadas conocidas. No se hizo inspección visual de navegador en esta entrega.