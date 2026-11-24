import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService,errorMessage } from '../services/auth.service';
import { CommunityService,Ndc } from '../services/community.service';
import { NdcFormComponent } from '../shared/ndc-form.component';
import { MemberDirectoryComponent } from '../shared/member-directory.component';
@Component({imports:[RouterLink,FormsModule,NdcFormComponent,MemberDirectoryComponent],template:`
<section class="page-heading heading-actions"><div><div class="eyebrow">LA RED REGIONAL</div><h1>Community</h1><p>Conoce los centros y las personas que conectan nuestra región.</p></div>@if(auth.user()?.role==='ADMIN'){<button class="primary" (click)="creating.set(!creating())">{{creating()?'Cerrar formulario':'Crear NDC +'}}</button>}</section>
@if(creating()){<lac-ndc-form (saved)="creating.set(false);load()"/>}
<p class="info-note"><a routerLink="/region">Consultar fichas de país, necesidades regionales y validación de información →</a></p><label class="search-field">Buscar NDC<input [(ngModel)]="search" placeholder="Nombre, país o institución"></label>
@if(loading()){<p role="status">Cargando comunidad…</p>}
@if(error()){<p class="error" role="alert">{{error()}} <button (click)="load()">Reintentar</button></p>}
<div class="cards-grid">@for(ndc of filtered();track ndc.id){<article class="card listing-card"><span class="eyebrow muted">{{ndc.country}}</span><h2><a [routerLink]="['/community',ndc.id]">{{ndc.name}}</a></h2>@if(ndc.isProvisional){<p class="phase-tag">Agrupación por validar</p>}<p class="small">{{ndc.institution}}</p><p>{{ndc.description}}</p><div class="card-bottom"><span>{{ndc._count.members}} miembros</span><a [routerLink]="['/community',ndc.id]">Conocer NDC →</a></div></article>}@empty{@if(!loading()&&!error()){<div class="card empty-state">{{search?'No hay NDCs que coincidan con tu búsqueda.':'Aún no hay NDCs registrados.'}}</div>}}</div>
<lac-member-directory/>
`}) export class CommunityComponent {
 auth=inject(AuthService);private api=inject(CommunityService);ndcs=signal<Ndc[]>([]);loading=signal(true);error=signal('');creating=signal(false);search='';
 constructor(){void this.load();} filtered(){const q=this.search.trim().toLowerCase();return this.ndcs().filter(n=>[n.name,n.country,n.institution].join(' ').toLowerCase().includes(q));}
 async load(){this.loading.set(true);this.error.set('');try{this.ndcs.set(await this.api.list());}catch(e){this.error.set(errorMessage(e));}finally{this.loading.set(false);}}
}
