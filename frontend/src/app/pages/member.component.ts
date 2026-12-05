import {TranslatePipe} from '../i18n/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService, errorMessage, Profile } from '../services/auth.service';
import { AvatarComponent } from '../shared/avatar.component';
@Component({ imports: [TranslatePipe, DatePipe, RouterLink, AvatarComponent], template: `
 <section class="page-heading"><div class="eyebrow">{{ "PERFIL DE MIEMBRO" | translate }}</div><h1>{{ "Experiencia en la red." | translate }}</h1></section>
 @if (loading()) { <div class="card editor" role="status">{{ "Cargando perfil…" | translate }}</div> }
 @if (error()) { <div class="card editor"><p class="error" role="alert">{{ (error()) | translate }}</p><button class="primary" (click)="load()">{{ "Reintentar" | translate }}</button></div> }
 @if (member(); as p) { @if(p.isProvisional){<p class="info-note">{{ "Miembro provisional. Los datos y la afiliación NDC provienen de las fuentes aportadas y están pendientes de validación. Este perfil no tiene acceso habilitado." | translate }}</p>} <article class="card editor"><div class="member-heading"><lac-avatar [name]="p.fullName" [url]="p.avatarUrl"/><div><h2>{{ p.fullName }}</h2><p>{{ (p.position) | translate }} · {{ p.country }}</p></div></div><p>{{ p.institution }}</p>@if(p.ndc){<p><a [routerLink]="['/community',p.ndc.id]">{{ p.ndc.name }} · {{ p.ndc.country }}</a></p>}<p class="biography">{{ (p.biography | translate:true) || ('Este miembro aún no ha añadido su biografía.' | translate) }}</p><div class="form-grid">@for (section of [{ title: 'Expertise', tags: p.expertise }, { title: 'Tecnologías', tags: p.technologies }, { title: 'Áreas de trabajo o interés', tags: p.interests }]; track section.title) { <section><h3>{{ (section.title) | translate }}</h3><div class="tags">@for(tag of section.tags; track tag) { <span>{{ (tag) | translate }}</span> } @empty { <span class="muted">{{ "Sin especificar" | translate }}</span> }</div></section> }</div><p class="small muted separated">{{ (p.isProvisional?"Perfil incorporado el":"Miembro desde") | translate }} {{ (p.createdAt | date:'dd/MM/yyyy') | translate }}</p></article> }
 <p><a routerLink="/" class="text-link">{{ "← Volver al inicio" | translate }}</a></p>
` })
export class MemberComponent {
 private auth = inject(AuthService); private route = inject(ActivatedRoute); member = signal<Profile | null>(null); loading = signal(true); error = signal('');
 constructor() { this.route.paramMap.subscribe(() => void this.load()); }
 async load() { this.loading.set(true); this.error.set(''); this.member.set(null); try { this.member.set(await this.auth.profile(this.route.snapshot.paramMap.get('id')!)); } catch(e) { this.error.set(errorMessage(e)); } finally { this.loading.set(false); } }
}
