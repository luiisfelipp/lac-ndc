# Demo en Oracle Cloud

Despliegue realizado el 18-11-2026 en https://lac-ctbt.com, en la instancia Ubuntu existente. El registro A de `@` apunta a `155.181.144.211`. No se crearon instancias ni volúmenes adicionales.

## Servicios y archivos

| Componente | Configuración |
|---|---|
| Frontend | Angular compilado localmente; Nginx sirve `/opt/lac-ndc/current/frontend/dist/lac/browser` |
| Backend | `lac-ndc.service`, usuario `lacndc`, `127.0.0.1:3100` |
| Base | PostgreSQL 16, base y rol `lac_ndc`, solo loopback:5432 |
| Secretos | `/etc/lac-ndc/backend.env`, root:lacndc, modo 0640 |
| Versiones | `/opt/lac-ndc/releases/20261118-01`; enlace `/opt/lac-ndc/current` |
| Nginx | `/etc/nginx/sites-available/lac-ndc` y `/etc/nginx/snippets/lac-api.conf` |
| HTTPS | Let's Encrypt, certificado `lac-ctbt.com`, renovación mediante `certbot.timer` |
| Copias | `/var/backups/lac-ndc`, acceso root; `lac-ndc-backup.timer`, 06:20 UTC con dispersión de cinco minutos |

Las plantillas utilizadas están en [deploy/oracle](../deploy/oracle). El sitio preexistente `ramonaraya.cl` mantiene su servicio, sus archivos y el puerto 3000. Nginx dirige cada dominio a su aplicación. El backend confía únicamente en el proxy local para identificar la IP cliente; Nginx sustituye las cabeceras reenviadas.

Node tiene heap máximo de 192 MiB, `UV_THREADPOOL_SIZE=1`, límite de servicio de 320 MiB y tres conexiones Prisma. PostgreSQL usa 64 MiB de shared buffers y hasta quince conexiones. Estos ajustes son para una demo pequeña y requieren volver a medir si aumenta el uso. La swap existente de 1 GiB se conserva.

## Acceso inicial y datos

Se crearon `admin@lac-ctbt.com` (ADMIN) y `demo@lac-ctbt.com` (USER) con claves aleatorias exclusivas de esta demo. Las contraseñas están únicamente en `.local/server-demo-access.txt` del equipo de desarrollo, excluido de Git. No se reutilizó la base local ni sus claves. Los valores SEED se retiraron del entorno del servicio tras la importación.

Se aplicaron ocho migraciones y se cargaron tres rutas de aprendizaje, catorce fichas regionales y treinta y cinco miembros provisionales agrupados en doce NDC. Con las dos cuentas demo hay treinta y siete usuarios. La ficha fuente actual de Chile ya excluye la atribución de AS018 a California. Los perfiles y afiliaciones continúan pendientes de validación. Los perfiles provisionales no permiten iniciar sesión. Los correos y procedencias privadas no se publican en el directorio.

El registro de usuarios conserva el comportamiento de la aplicación: está abierto. El correo y las contraseñas no tienen todavía recuperación o cambio desde la interfaz. No se configuró envío de correo. Antes de un piloto cerrado debe acordarse la política de altas y de validación de personas.

## Operación por SSH

```bash
sudo systemctl status lac-ndc --no-pager
sudo journalctl -u lac-ndc -n 100 --no-pager
sudo systemctl restart lac-ndc
sudo nginx -t
sudo systemctl reload nginx
free -h
sudo systemctl list-timers lac-ndc-backup.timer certbot.timer
sudo systemctl start lac-ndc-backup.service
```

Las copias diarias usan pg_dump en formato custom, comprueban que pg_restore pueda leerlas y conservan aproximadamente siete días. Se verificó una restauración completa en una base temporal separada y se eliminó exclusivamente esa base de comprobación. Las copias están en el mismo servidor; para recuperación ante pérdida de la instancia falta una copia externa. No se ha automatizado ninguna transferencia externa.

## Actualización

Compilar backend y frontend en el equipo de desarrollo. Preparar un archivo que incluya explícitamente `package.json`, `package-lock.json`, `.npmrc`, `backend/package.json`, `backend/dist`, `backend/prisma`, `frontend/package.json` y `frontend/dist/lac/browser`. Incluir el helper de importación solo cuando se vaya a ejecutar esa importación. Excluir `.env`, `.git`, `.local`, node_modules de Windows y respaldos.

Extraer en un directorio nuevo de releases; instalar dependencias del workspace backend y generar Prisma en Linux. Para migrar, cargar el entorno protegido con `node --env-file=/etc/lac-ndc/backend.env node_modules/prisma/build/index.js migrate deploy --schema=backend/prisma/schema.prisma` mientras el CLI esté instalado. Hacer una copia antes de migrar. Retirar dependencias de desarrollo con `npm prune --omit=dev --workspace backend --include-workspace-root`. Cambiar el enlace current y reiniciar únicamente lac-ndc. No reiniciar el otro servicio ni reemplazar sus sitios Nginx. Repetir las comprobaciones HTTP y de permisos. Las importaciones iniciales no deben ejecutarse de nuevo salvo necesidad explícita.

Un cambio del enlace current permite recuperar una versión previa del código, pero no revierte migraciones de base. Revisar compatibilidad antes de hacerlo. La primera publicación tiene una sola versión desplegada.

## Verificación de esta publicación

- Build de NestJS y Angular completado en Windows; dependencias nativas y cliente Prisma generados en Ubuntu.
- Doce pruebas unitarias backend y veintiuna frontend correctas. Las cuarenta HTTP locales de la entrega anterior no se repitieron en producción.
- Comprobaciones por HTTP y HTTPS con ambas cuentas: login, cookie Secure/HttpOnly/SameSite, permisos ADMIN, consulta de datos, logout y revocación, rechazo de origen ajeno y protección de archivos ocultos.
- Comprobadas rutas SPA, recursos JS/CSS, catorce países, tres rutas de aprendizaje y treinta y siete usuarios.
- Restauración completa del respaldo verificada; servicios habilitados al arranque y reinicio de LAC comprobado.
- El sitio preexistente siguió respondiendo con HTTP 200. Tras las pruebas quedaron unos 600 MiB de memoria disponibles; no es una prueba de carga ni garantiza concurrencia.
- No se hizo inspección visual ni interacción en un navegador real.

Tras cambiar el DNS, los servidores autoritativos y resolutores públicos ya dieron la IP correcta, pero algunas cachés conservaron las IP de aparcamiento durante su TTL. Las primeras pruebas HTTPS desde el equipo local se realizaron fijando la IP de conexión, manteniendo la validación del certificado y su nombre.

Comprobación final desde el PC usando el DNS normal: HTTPS /login respondió 200 y HTTP redirigió con 308 a HTTPS. La propagación ya permite acceder desde el equipo del usuario.

Renovación de certificado comprobada con certbot renew --cert-name lac-ctbt.com --dry-run --non-interactive --run-deploy-hooks --no-random-sleep-on-renew: simulación correcta y recarga de Nginx verificada.

## Despliegue automático con GitHub Actions

El workflow `.github/workflows/deploy.yml` comprueba los pushes y pull requests a `main`. Los pull requests solo compilan y prueban; el despliegue corresponde a `main`, también mediante el botón Run workflow de GitHub Actions. La puesta en marcha requiere instalar primero `deploy/oracle/setup-github.sh` en el servidor con autorización administrativa y configurar las variables y secrets del repositorio.

La compilación usa Node 22 y una base PostgreSQL 18 exclusiva de CI. Ejecuta las pruebas backend, frontend, HTTP y de validación del paquete, y publica un artefacto que contiene únicamente el programa compilado, manifiestos y migraciones. La transferencia SSH se realiza en un job separado de la compilación. Las acciones oficiales están fijadas por SHA y el token del workflow tiene permiso de lectura de contenido.

Hasta configurar LAC_DEPLOY_HOST, el job de despliegue se omite. Esta variable se configura al final, después de comprobar SSH y guardar los secrets.

Variables del repositorio: `LAC_DEPLOY_HOST=155.181.144.211` y `LAC_DEPLOY_USER=lacdeploy`. Secrets: `LAC_DEPLOY_SSH_KEY` (clave privada exclusiva del despliegue) y `LAC_DEPLOY_KNOWN_HOSTS` (clave pública del host comprobada mediante la conexión SSH administrativa existente). No se utiliza en GitHub la clave SSH de ubuntu, ni se copian los secretos de la base, archivos .env o contactos privados.

El usuario lacdeploy recibe una clave con comando forzado que admite solamente `deploy <SHA de commit>` y `status`; se deshabilitan terminal y reenvíos. Sus únicos permisos sudo son ejecutar el respaldo de LAC y reiniciar lac-ndc.service. Pertenece al grupo lacndc para leer el entorno que requiere Prisma. El usuario de ejecución de la aplicación sigue siendo lacndc. El código desplegado pertenece a lacdeploy, sin escritura para el proceso de aplicación.

En cada publicación se valida el archivo recibido, se instala el backend, se genera Prisma, se crea un respaldo, se aplican las migraciones pendientes y se activa una carpeta nueva mediante el enlace current. Se comprueban el backend y HTTPS. Si falla la comprobación después del cambio, se recupera el código anterior; las migraciones de base no se revierten automáticamente. Si una migración rompe compatibilidad, hay que evaluar la recuperación usando el respaldo. Los seeds no se repiten y se conservan los datos existentes.

Se conservan las cinco versiones automáticas más recientes, además de la versión activa y la anterior cuando corresponda. La versión inicial manual se conserva. La configuración Nginx, systemd y los scripts privilegiados instalados no se sustituyen automáticamente con cada push: sus cambios requieren aplicar las plantillas revisadas por SSH.

Una vez que lacdeploy pasa a ser propietario de /opt/lac-ndc, una actualización manual requiere crear el directorio y ejecutar la instalación como lacdeploy mediante el acceso administrativo ubuntu; los comandos anteriores que creaban carpetas directamente como ubuntu requieren ajustar ese usuario. Las versiones y archivos de la base siguen en el servidor.

Configuración remota instalada con autorización explícita el 23-11-2026: usuario lacdeploy, clave restringida, scripts y dos permisos sudo. Secrets y variables guardados en GitHub. El historial de ejecuciones de Test and deploy LAC muestra el resultado de cada publicación; un job de despliegue omitido indica que no se cumplieron sus condiciones.
