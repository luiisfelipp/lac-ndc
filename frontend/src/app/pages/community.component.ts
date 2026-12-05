import {TranslatePipe} from '../i18n/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService,errorMessage } from '../services/auth.service';
import { CommunityService,Ndc } from '../services/community.service';
import { NdcFormComponent } from '../shared/ndc-form.component';
import { MemberDirectoryComponent } from '../shared/member-directory.component';
@Component({imports: [TranslatePipe, RouterLink,FormsModule,NdcFormComponent,MemberDirectoryComponent],template:`
<section class="page-heading heading-actions"><div><div class="eyebrow">{{ "LA RED REGIONAL" | translate }}</div><h1>{{ "Community" | translate }}</h1><p>{{ "Conoce los centros y las personas que conectan nuestra región." | translate }}</p></div>@if(auth.user()?.role==='ADMIN'){<button class="primary" (click)="creating.set(!creating())">{{ (creating()?'Cerrar formulario':'Crear NDC +') | translate }}</button>}</section>
@if(creating()){<lac-ndc-form (saved)="creating.set(false);load()"/>}
<p class="info-note"><a routerLink="/region">{{ "Consultar fichas de país, necesidades regionales y validación de información →" | translate }}</a></p><label class="search-field">{{ "Buscar NDC" | translate }}<input [(ngModel)]="search" [attr.placeholder]="&quot;Nombre, país o institución&quot; | translate"></label>
@if(loading()){<p role="status">{{ "Cargando comunidad…" | translate }}</p>}
@if(error()){<p class="error" role="alert">{{ (error()) | translate }} <button (click)="load()">{{ "Reintentar" | translate }}</button></p>}
<div class="cards-grid">@for(ndc of filtered();track ndc.id){<article class="card listing-card"><span class="eyebrow muted">{{ ndc.country }}</span><h2><a [routerLink]="['/community',ndc.id]">{{ ndc.name }}</a></h2>@if(ndc.isProvisional){<p class="phase-tag">{{ "Agrupación por validar" | translate }}</p>}<p class="small">{{ ndc.institution }}</p><p>{{ (ndc.description) | translate:true }}</p><div class="card-bottom"><span>{{ (ndc._count.members) | translate }} {{ "miembros" | translate }}</span><a [routerLink]="['/community',ndc.id]">{{ "Conocer NDC →" | translate }}</a></div></article>}@empty{@if(!loading()&&!error()){<div class="card empty-state">{{ (search?'No hay NDCs que coincidan con tu búsqueda.':'Aún no hay NDCs registrados.') | translate }}</div>}}</div>
<lac-member-directory/>
`}) export class CommunityComponent {
 auth=inject(AuthService);private api=inject(CommunityService);ndcs=signal<Ndc[]>([]);loading=signal(true);error=signal('');creating=signal(false);search='';
 constructor(){void this.load();} filtered(){const q=this.search.trim().toLowerCase();return this.ndcs().filter(n=>[n.name,n.country,n.institution].join(' ').toLowerCase().includes(q));}
 async load(){this.loading.set(true);this.error.set('');try{this.ndcs.set(await this.api.list());}catch(e){this.error.set(errorMessage(e));}finally{this.loading.set(false);}}
}
