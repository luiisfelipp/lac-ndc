import {Component,inject,input,output,signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {CommunityService} from '../services/community.service';
import {Profile,errorMessage} from '../services/auth.service';
import {Page} from '../services/discussions.service';
import {AvatarComponent} from './avatar.component';
@Component({selector:'lac-member-directory',imports:[FormsModule,RouterLink,AvatarComponent],template:`
<section class="section-spaced"><h2>{{selectable()?'Buscar e incorporar un miembro':'Profesionales de la red'}}</h2><p class="muted small">Encuentra personas por nombre, institución, cargo, país o un área de expertise.</p><form class="filters" (ngSubmit)="page=1;load()"><label>Nombre o experiencia<input name="q" [(ngModel)]="q" placeholder="Nombre, institución, cargo o biografía" maxlength="200"></label><label>País<input name="country" [(ngModel)]="country" maxlength="100"></label><label>Expertise exacta<input name="expertise" [(ngModel)]="expertise" maxlength="60" placeholder="Ej.: Sismología"></label><button class="primary">Buscar</button></form>
@if(loading()){<p role="status">Buscando miembros…</p>}@if(error()){<p class="error" role="alert">{{error()}} <button (click)="load()">Reintentar</button></p>}
@if(result();as r){<p class="muted small">{{r.total}} miembros encontrados</p><div class="cards-grid">@for(m of r.items;track m.id){<article class="card listing-card"><div class="member-heading"><lac-avatar [name]="m.fullName" [url]="m.avatarUrl"/><div><h3><a [routerLink]="['/members',m.id]">{{m.fullName}}</a></h3><p>{{m.position||'Miembro de la comunidad'}}</p></div></div><p>{{m.country}} · {{m.institution||'Institución sin especificar'}}</p>@if(m.ndc){<a class="small" [routerLink]="['/community',m.ndc.id]">{{m.ndc.name}}</a>}<div class="tags section-spaced">@for(tag of m.expertise;track tag){<span>{{tag}}</span>}</div>@if(selectable()){<button class="secondary" [disabled]="disabled()" (click)="selected.emit(m.id)">Incorporar a este NDC</button>}</article>}@empty{<p class="card empty-state">No hay miembros para estos filtros.</p>}</div><div class="pagination"><button class="secondary" [disabled]="page<=1||loading()" (click)="page=page-1;load()">← Anterior</button><span>Página {{page}}</span><button class="secondary" [disabled]="page*r.limit>=r.total||loading()" (click)="page=page+1;load()">Siguiente →</button></div>}</section>
`})export class MemberDirectoryComponent{
 selectable=input(false);disabled=input(false);selected=output<string>();private api=inject(CommunityService);result=signal<Page<Profile>|null>(null);loading=signal(true);error=signal('');q='';country='';expertise='';page=1;private request=0;
 constructor(){void this.load();}
 async load(){const request=++this.request;this.loading.set(true);this.error.set('');this.result.set(null);try{const r=await this.api.members({q:this.q.trim(),country:this.country.trim(),expertise:this.expertise.trim(),page:this.page});if(request===this.request)this.result.set(r);}catch(e){if(request===this.request)this.error.set(errorMessage(e));}finally{if(request===this.request)this.loading.set(false);}}
}
