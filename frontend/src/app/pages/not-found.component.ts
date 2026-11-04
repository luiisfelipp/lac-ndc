import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({ imports: [RouterLink], template: `<section class="page-heading"><div class="eyebrow">404</div><h1>No encontramos esta página.</h1><p>La dirección no existe en esta versión de LAC.</p><a class="primary" routerLink="/">Volver al inicio →</a></section>` })
export class NotFoundComponent {}
