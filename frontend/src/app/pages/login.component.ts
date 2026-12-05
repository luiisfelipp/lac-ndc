import {TranslatePipe} from '../i18n/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { safeReturnUrl } from '../core/auth';
import { AuthService, errorMessage } from '../services/auth.service';
@Component({ standalone: true, imports: [TranslatePipe, ReactiveFormsModule, RouterLink], template: `
 <div class="auth-layout"><section class="auth-story"><div class="eyebrow"><span class="status-dot"></span>  {{ "UNA RED. UNA REGIÓN." | translate }}</div><h1>{{ "La ciencia avanza" | translate }}<br>{{ "cuando nos" | translate }}<br><em>{{ "conectamos." | translate }}</em></h1><p>{{ "El punto de encuentro de quienes implementan, representan, estudian y apoyan el TPCE/CTBT en Latinoamérica y el Caribe." | translate }}</p>
 <div class="signal-art" aria-hidden="true"><svg viewBox="0 0 500 150"><path class="signal-baseline" d="M0 75H500"/><path d="M0 75h70l8-7 8 14 8-9h33l8-16 8 32 10-24 10 10h40l7-32 10 74 10-96 10 112 10-73 8 26 8-11h38l8-16 10 30 10-22 7 8h68l8-4 8 4h40"/></svg><span>{{ "KNOWLEDGE WITHOUT BORDERS" | translate }}</span></div>
 <div class="story-foot"><span>{{ "01 / CONECTAR" | translate }}</span><span>{{ "LATIN AMERICA & THE CARIBBEAN" | translate }}</span></div></section>
 <section class="auth-panel"><div class="eyebrow muted">{{ "BIENVENIDO A LAC CTBT COMMUNITY" | translate }}</div><h2>{{ "Tu comunidad." | translate }}<br>{{ "Tu próximo intercambio." | translate }}</h2><p class="muted intro">{{ "Inicia sesión para acceder a tu espacio profesional." | translate }}</p>
 @if (error()) { <p class="error" role="alert">{{ (error()) | translate }}</p> }
 <form [formGroup]="form" (ngSubmit)="submit()"><label>{{ "Correo electrónico" | translate }}<input type="email" formControlName="email" autocomplete="email" [attr.placeholder]="&quot;nombre@institucion.org&quot; | translate" maxlength="254" required></label><label>{{ "Contraseña" | translate }}<input type="password" formControlName="password" autocomplete="current-password" maxlength="128" required></label>
 @if (form.invalid && form.touched) { <p class="error" role="alert">{{ "Introduce un correo válido y tu contraseña." | translate }}</p> }
 <button class="primary wide" [disabled]="busy()" type="submit">{{ (busy() ? 'Iniciando sesión…' : 'Iniciar sesión') | translate }} <span>→</span></button></form>
 <p class="auth-switch">{{ "¿Primera vez en la comunidad?" | translate }} <a routerLink="/register">{{ "Crea tu perfil" | translate }}</a></p><div class="trust-note"><span>◇</span><p>{{ "Un espacio profesional para compartir experiencia y fortalecer la colaboración regional." | translate }}</p></div>
 </section></div>
` })
export class LoginComponent {
 private auth = inject(AuthService); private router = inject(Router); private route = inject(ActivatedRoute);
 busy = signal(false); error = signal(this.route.snapshot.queryParamMap.has('unavailable') ? 'La API no está disponible. Inténtalo nuevamente.' : '');
 form = new FormGroup({ email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(254)] }), password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(128)] }) });
 async submit() { if (this.busy()) return; if (this.form.invalid) { this.form.markAllAsTouched(); return; } this.busy.set(true); this.error.set(''); try { const { email, password } = this.form.getRawValue(); await this.auth.login(email, password); await this.router.navigateByUrl(safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'))); } catch(e) { this.error.set(errorMessage(e)); } finally { this.busy.set(false); } }
}
