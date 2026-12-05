import {TranslatePipe} from '../i18n/translate.pipe';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({ imports: [TranslatePipe, RouterLink], template: `<section class="page-heading"><div class="eyebrow">404</div><h1>{{ "No encontramos esta página." | translate }}</h1><p>{{ "La dirección no existe en esta versión de LAC." | translate }}</p><a class="primary" routerLink="/">{{ "Volver al inicio →" | translate }}</a></section>` })
export class NotFoundComponent {}
