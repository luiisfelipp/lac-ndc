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
