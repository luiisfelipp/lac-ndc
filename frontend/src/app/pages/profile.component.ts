import {TranslatePipe} from '../i18n/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService, errorMessage } from '../services/auth.service';
import { AvatarComponent } from '../shared/avatar.component';
import { ProfileFormComponent, profileForm, profileInput } from '../shared/profile-form.component';
@Component({ imports: [TranslatePipe, ReactiveFormsModule, ProfileFormComponent, AvatarComponent, DatePipe], template: `
 <section class="page-heading"><div class="eyebrow">{{ "IDENTIDAD PROFESIONAL" | translate }}</div><h1>{{ "Mi perfil" | translate }}</h1><p>{{ "Así comienza tu conexión con la red regional." | translate }}</p></section>
 <div class="profile-layout"><aside class="card profile-summary"><lac-avatar [name]="auth.user()!.fullName" [url]="auth.user()!.avatarUrl"/><h2>{{ auth.user()!.fullName }}</h2><p>{{ auth.user()!.country }}</p><span class="phase-tag">{{ (auth.user()!.role === 'ADMIN' ? 'ADMINISTRADOR' : 'MIEMBRO') | translate }}</span><dl><dt>{{ "Correo privado" | translate }}</dt><dd>{{ auth.user()!.email }}</dd><dt>{{ "Miembro desde" | translate }}</dt><dd>{{ (auth.user()!.createdAt | date:'dd/MM/yyyy') | translate }}</dd><dt>{{ "Institución" | translate }}</dt><dd>{{ auth.user()!.institution || ('Sin especificar' | translate) }}</dd></dl><p class="small muted">{{ "El correo y el rol solo se muestran en tu propio perfil." | translate }}</p></aside>
 <section class="card editor"><h2>{{ "Información profesional" | translate }}</h2><p class="muted">{{ "Estos datos pueden consultarlos los miembros autenticados." | translate }}</p><form [formGroup]="form" (ngSubmit)="save()"><lac-profile-form [form]="form"/>
 @if (error()) { <p class="error" role="alert">{{ (error()) | translate }}</p> } @if (success()) { <p class="success" role="status">{{ "Perfil actualizado correctamente." | translate }}</p> }
 <div class="form-actions"><span class="small muted">{{ "* Campos obligatorios" | translate }}</span><button class="primary" type="submit" [disabled]="busy()">{{ (busy() ? 'Guardando…' : 'Guardar cambios →') | translate }}</button></div></form></section></div>
` })
export class ProfileComponent {
 readonly auth = inject(AuthService); form = profileForm(); busy = signal(false); error = signal(''); success = signal(false);
 constructor() { const p = this.auth.user()!; this.form.patchValue({ ...p, ndcId:p.ndcId||'', avatarUrl: p.avatarUrl || '', expertise: p.expertise.join(', '), technologies: p.technologies.join(', '), interests: p.interests.join(', ') }); }
 async save() { if(this.busy()) return; this.success.set(false); this.error.set(''); if(this.form.invalid) { this.form.markAllAsTouched(); return; } this.busy.set(true); try { await this.auth.save(profileInput(this.form)); this.success.set(true); } catch(e) { this.error.set(errorMessage(e)); } finally { this.busy.set(false); } }
}
