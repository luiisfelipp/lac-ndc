import {Component,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {AuthService,errorMessage} from '../services/auth.service';
import {Discussion,DiscussionsService} from '../services/discussions.service';
import {Training,TrainingsService} from '../services/trainings.service';
import {CommunityService,Ndc} from '../services/community.service';
import {PostCardComponent} from '../shared/post-card.component';
import {TrainingCardComponent} from '../shared/training-card.component';
type Activity={id:string;title:string;date:string;link:string[];kind:string};
@Component({imports:[RouterLink,DatePipe,PostCardComponent,TrainingCardComponent],template:`
<section class="home-hero"><div class="eyebrow"><span class="status-dot"></span> LATIN AMERICA & THE CARIBBEAN</div><h1>LAC NDC<br><em>Community</em><span class="title-period">.</span></h1><p>Connecting National Data Centres across<br>Latin America and the Caribbean.</p><a class="primary" routerLink="/discussions" [queryParams]="{new:'1'}">Iniciar una discusión <span>↗</span></a><div class="hero-number" aria-hidden="true">LAC<span>REGIONAL NETWORK</span></div></section>
<p class="home-greeting">Hola, {{auth.user()!.fullName}}. Bienvenido a tu comunidad.</p>
@if(loading()){<p role="status">Cargando la actividad de la comunidad…</p>}@if(errors().length){<div class="error" role="alert">@for(error of errors();track $index){<p>{{error}}</p>}<button class="secondary" (click)="load()">Reintentar</button></div>}
<div class="discussion-layout section-spaced"><div><section><div class="dashboard-section-title"><h2>Últimas discusiones</h2><a routerLink="/discussions">Ver todas →</a></div>@for(post of recent();track post.id){<lac-post-card [post]="post"/>}@empty{@if(!loading()&&!failed().includes('recent')){<div class="card empty-state">Todavía no hay discusiones. Inicia la primera pregunta de la comunidad.</div>}}</section>
<section class="section-spaced"><div class="dashboard-section-title"><h2>Discusiones populares</h2><a routerLink="/discussions" [queryParams]="{sort:'popular'}">Explorar →</a></div>@for(post of popular();track post.id){<lac-post-card [post]="post"/>}@empty{@if(!loading()&&!failed().includes('popular')){<div class="card empty-state">Las discusiones con likes aparecerán aquí.</div>}}</section>
<section class="section-spaced"><div class="dashboard-section-title"><h2>Próximas capacitaciones</h2><a routerLink="/trainings">Ver agenda →</a></div><div class="cards-grid">@for(training of trainings();track training.id){<lac-training-card [training]="training"/>}@empty{@if(!loading()&&!failed().includes('trainings')){<div class="card empty-state">Aún no hay próximas capacitaciones publicadas.</div>}}</div></section></div>
<aside><section class="card sidebar-section"><div class="eyebrow muted">NUESTRA REGIÓN</div><h2 class="section-spaced">NDCs de la comunidad</h2>@for(ndc of ndcs();track ndc.id){<a class="sidebar-link" [routerLink]="['/community',ndc.id]">{{ndc.name}}<br><span class="small muted">{{ndc.country}} · {{ndc._count.members}} miembros</span></a>}@empty{@if(!loading()&&!failed().includes('ndcs')){<p class="small muted">Aún no hay NDCs registrados.</p>}}<a class="text-link section-spaced" routerLink="/community">Explorar la comunidad →</a></section>
@if(activity().length){<section class="card sidebar-section"><h2>Actividad reciente</h2>@for(item of activity();track item.id){<a class="sidebar-link" [routerLink]="item.link"><span class="small muted">{{item.kind}} · {{item.date|date:'dd/MM/yyyy'}}</span><br>{{item.title}}</a>}</section>}
<section class="card sidebar-section"><h2>Accesos rápidos</h2><a class="sidebar-link" routerLink="/profile">Actualizar mi perfil ↗</a><a class="sidebar-link" routerLink="/community">Encontrar profesionales ↗</a><a class="sidebar-link" routerLink="/trainings">Consultar capacitaciones ↗</a></section></aside></div>
`})export class HomeComponent{
 auth=inject(AuthService);private postsApi=inject(DiscussionsService);private trainingApi=inject(TrainingsService);private community=inject(CommunityService);recent=signal<Discussion[]>([]);popular=signal<Discussion[]>([]);trainings=signal<Training[]>([]);ndcs=signal<Ndc[]>([]);activity=signal<Activity[]>([]);loading=signal(true);errors=signal<string[]>([]);failed=signal<string[]>([]);
 constructor(){void this.load();}
 async load(){this.loading.set(true);this.errors.set([]);this.failed.set([]);const results=await Promise.allSettled([this.postsApi.list({limit:4}),this.postsApi.list({limit:3,sort:'popular'}),this.trainingApi.list({limit:3,period:'upcoming'}),this.community.list()]);
 const[recent,popular,trainings,ndcs]=results;
 if(recent.status==='fulfilled')this.recent.set(recent.value.items);else this.recent.set([]);
 if(popular.status==='fulfilled')this.popular.set(popular.value.items.filter(p=>p._count.likes>0));else this.popular.set([]);
 if(trainings.status==='fulfilled')this.trainings.set(trainings.value.items);else this.trainings.set([]);
 if(ndcs.status==='fulfilled')this.ndcs.set(ndcs.value.slice(0,5));else this.ndcs.set([]);
 const keys=['recent','popular','trainings','ndcs'],labels=['Últimas discusiones','Discusiones populares','Capacitaciones','Comunidad'];results.forEach((r,i)=>{if(r.status==='rejected'){this.errors.update(e=>[...e,`${labels[i]}: ${errorMessage(r.reason)}`]);this.failed.update(f=>[...f,keys[i]]);}});
 this.activity.set(this.recent().map(p=>({id:p.id,title:p.title,date:p.createdAt,link:['/discussions',p.id],kind:'Discusión publicada'})).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4));this.loading.set(false);
 }
}
