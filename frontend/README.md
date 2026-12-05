# Frontend LAC

Angular 21 standalone, TypeScript, Reactive/Template Forms, Router y HttpClient. Organización: core para rutas/guard/interceptor, services para REST/sesión, shared para componentes reutilizables y pages para vistas.

```powershell
# Desde la raíz; backend en el puerto 3000
npm.cmd run start:frontend
npm.cmd run build -w frontend
npm.cmd run test -w frontend
```

URL: http://localhost:4200. Proxy /api en proxy.conf.json. Sin secretos del backend en frontend ni tokens en localStorage. Cookies HttpOnly; guard restaura sesión desde /api/users/me e interceptor maneja expiración. Permisos definitivos aplicados en NestJS.

Rutas: /login, /register, /, /profile, /members/:id, /community, /community/:id, /discussions, /discussions/:id, /trainings y fallback 404. Excepto acceso/registro/404, están protegidas por sesión. Menú móvil con aria-expanded; navbar sin botón permanente de creación. Home y Discussions ofrecen iniciar discusiones.

Componentes compartidos: avatar, formulario profesional, formulario NDC, PostCard/PostForm, TrainingCard/TrainingForm y directorio profesional. NDCs, profesionales, posts, likes, comentarios y capacitaciones provienen de la API. Perfiles públicos excluyen correo/rol. Formularios de administración y moderación dependen del rol; el backend comprueba cada operación.

Home carga secciones independientemente y muestra errores por sección. Actividad derivada de publicaciones existentes; populares requiere likes reales. Sin estadísticas ficticias. Fechas con hora informan la zona horaria local; sin hora conservan el día calendario.

Build: frontend/dist/lac/browser. Servidor de archivos con fallback SPA a index.html y /api en el mismo origen. Consulta [README principal](../README.md) para credenciales demo, configuración, tests y límites de verificación.

La ruta protegida /onboarding integra selección de ruta técnica, progreso real, evidencia, historial y gestión administrativa. Los pilotos no representan certificación CTBTO; las evidencias no forman parte del perfil público. Véase [marco funcional](../docs/onboarding-framework.md).

Rutas protegidas /region y /region/:code: fichas de país con procedencia, prioridades, solicitudes/ofertas y correcciones/revisiones administrativas. Accesos desde Community y Home. No se usan afiliaciones autoseleccionadas como prueba de representación oficial. [Alcance](../docs/regional-data-and-collaboration.md).

Identidad visual propia en src/theme.css, con portada y navegación renovadas. CountryEditor permite edición administrativa con vista previa; profileDifferences representa cambios institucionales de forma legible. No se requieren imágenes ni fuentes externas. [Alcance y pruebas](../docs/directory-stewardship-and-design.md).

Los perfiles importados y las agrupaciones nacionales por confirmar muestran etiquetas provisionales. La fecha de importación no se presenta como ingreso efectivo a la comunidad; contactos y procedencia privada no se exponen. Se corrigieron tildes y separadores dañados en la interfaz.

## Inicio público y acceso de miembros

La portada /, la iniciativa /about y los recursos oficiales /resources son públicos. El directorio, las fichas regionales, las discusiones, la agenda interna, el onboarding personal y los perfiles requieren sesión. Las páginas públicas solo consultan opcionalmente /api/users/me para recuperar una sesión existente; una respuesta 401 no provoca redirección ni carga datos privados. Si la API no responde, su contenido informativo sigue disponible.

El guard de miembros redirige a /login con returnUrl y el login devuelve al usuario a ese destino interno. Las peticiones privadas que pierden la sesión también redirigen al login. El dashboard conserva su contenido para usuarios autenticados y al cerrar sesión se vuelve a la portada pública. Los endpoints y permisos del backend permanecen protegidos.

Las comprobaciones de navegación usan las rutas reales de Angular, HttpTestingController y el interceptor de sesión: portada anónima, recursos públicos, rutas privadas, recuperación de sesión y regreso después del login.

## Comunidad CTBT y alta inclusiva

La marca es LAC CTBT Community. El alta no solicita afiliación CND y envía ndcId:null; institución y cargo son opcionales y las áreas elegidas se guardan en interests[]. Foto y biografía quedan para Mi perfil. Mostrar contraseña solo cambia la visibilidad del campo; se mantiene el mínimo de 12 caracteres.

Mi perfil permite subir JPEG, PNG o WebP de hasta 5 MB. El navegador reduce y convierte la imagen a JPEG antes del envío JSON; el servidor la verifica, elimina metadatos y guarda una versión normalizada y pequeña. La foto se comparte únicamente mediante un endpoint autenticado. El correo y la contraseña siguen fuera del directorio de miembros.

## Idiomas y traducción

El selector Español / English permanece visible en la cabecera, guarda la preferencia localmente y actualiza el atributo `lang`. Las traducciones de la interfaz viven en `src/app/i18n/catalog.ts` y funcionan sin un servicio externo. Para nuevos textos de interfaz, añade la entrada al catálogo y usa el pipe `translate`; no traduzcas valores de formularios, nombres, afiliaciones, identificadores ni URLs.

El contenido de publicaciones, descripciones y otros textos admite traducción automática local con la API Translator del navegador, cuando esté disponible. Al elegir un idioma se intenta activar el traductor; si hace falta descargar un paquete, se muestra el estado en «Acerca de la traducción». Después de recargar se puede activar desde ese menú. «Ver contenido original» la desactiva sin modificar el idioma de la interfaz. La detección de idioma se usa cuando el navegador la proporciona; en su ausencia se asume el otro idioma de esta comunidad bilingüe. No se modifica ni guarda contenido traducido en la API y no se envía a un traductor externo. En navegadores no compatibles, la interfaz continúa en ambos idiomas y el contenido de los miembros conserva su idioma original.

Documentación de compatibilidad: https://developer.chrome.com/docs/ai/translator-api
