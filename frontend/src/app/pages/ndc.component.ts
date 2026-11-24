import {Component,inject,signal} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {CommunityService,Ndc} from '../services/community.service';
import {AuthService,errorMessage} from '../services/auth.service';
import {AvatarComponent} from '../shared/avatar.component';
import {NdcFormComponent} from '../shared/ndc-form.component';
import {MemberDirectoryComponent} from '../shared/member-directory.component';
@Component({imports:[RouterLink,AvatarComponent,NdcFormComponent,MemberDirectoryComponent],template:`
<p><a routerLink="/community">← Community</a></p>@if(loading()){<p role="status">Cargando NDC…</p>}@if(error()){<p class="error" role="alert">{{error()}} <button (click)="load()">Reintentar</button></p>}
@if(ndc();as n){<section class="page-heading heading-actions"><div><div class="eyebrow">{{n.country}}</div><h1>{{n.name}}</h1><p>{{n.institution}}</p></div>@if(auth.user()?.role==='ADMIN'){<button class="primary" (click)="editing.set(!editing())">{{editing()?'Cerrar edición':'Editar NDC'}}</button>}</section>
@if(n.isProvisional){<p class="info-note">Agrupación nacional provisional. La institución responsable y las afiliaciones requieren validación antes de presentarse como oficiales.</p>}@if(editing()){<lac-ndc-form [ndc]="n" (saved)="editing.set(false);load()"/>}<article class="card listing-card"><p class="biography">{{n.description}}</p>@if(n.website){<a [href]="n.website" target="_blank" rel="noopener noreferrer">Sitio de la institución ↗</a>}</article>
<section class="section-spaced"><h2>Miembros <span class="count-badge">{{n._count.members}}</span></h2><p class="muted">Los perfiles provisionales se incluyen en el directorio, pero no acreditan membresía oficial. Todos los miembros autenticados pueden consultarlos.</p><div class="cards-grid">@for(member of n.members;track member.id){<a class="card member-card" [routerLink]="['/members',member.id]"><lac-avatar [name]="member.fullName" [url]="member.avatarUrl"/><div><h3>{{member.fullName}}</h3><p>{{member.position||member.institution}}</p><span class="small muted">{{member.country}}</span>@if(member.isProvisional){<p class="phase-tag">Miembro provisional</p>}</div></a>}@empty{<div class="card empty-state">Este NDC aún no tiene miembros.</div>}</div></section>
@if(auth.user()?.role==='ADMIN'){@if(message()){<p role="status" class="success">{{message()}}</p>}<lac-member-directory [selectable]="true" [disabled]="busy()" (selected)="userId=$event;assign()"/>}}
`}) export class NdcComponent{
 auth=inject(AuthService);private api=inject(CommunityService);private route=inject(ActivatedRoute);ndc=signal<Ndc|null>(null);loading=signal(true);error=signal('');editing=signal(false);busy=signal(false);message=signal('');userId='';
 constructor(){this.route.paramMap.subscribe(()=>void this.load());}
 async load(){this.loading.set(true);this.error.set('');try{this.ndc.set(await this.api.detail(this.route.snapshot.paramMap.get('id')!));}catch(e){this.error.set(errorMessage(e));}finally{this.loading.set(false);}}
 async assign(){if(this.busy())return;this.busy.set(true);this.message.set('');try{await this.api.assign(this.userId,this.ndc()!.id);this.message.set('Miembro incorporado.');this.userId='';await this.load();}catch(e){this.error.set(errorMessage(e));}finally{this.busy.set(false);}}
}
