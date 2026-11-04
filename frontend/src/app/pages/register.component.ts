import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, errorMessage } from '../services/auth.service';
import { ProfileFormComponent, profileForm, profileInput } from '../shared/profile-form.component';
@Component({ imports: [ReactiveFormsModule, RouterLink, ProfileFormComponent], template: `
 <section class="page-heading"><div class="eyebrow">FORMA PARTE DE LA RED</div><h1>Tu experiencia tiene un lugar aquí.</h1><p>Comienza con tu perfil profesional. Los campos con * son obligatorios.</p></section>
 <section class="editor card"><form [formGroup]="credentials" (ngSubmit)="submit()"><div class="section-title"><span class="step">01</span><div><h2>Acceso a tu cuenta</h2><p>Tu correo y contraseña son privados.</p></div></div><div class="form-grid"><label>Correo electrónico *<input type="email" formControlName="email" autocomplete="email" required maxlength="254"></label><label>Contraseña *<input type="password" formControlName="password" autocomplete="new-password" minlength="12" maxlength="128" required><small>Entre 12 y 128 caracteres.</small></label></div>
 <div class="section-title separated"><span class="step">02</span><div><h2>Perfil profesional</h2><p>Comparte los datos que quieres mostrar a otros miembros.</p></div></div><lac-profile-form [form]="profile" />
 <p class="info-note">Todos los miembros autenticados pueden consultar los perfiles profesionales de la red.</p>
 @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
 <div class="form-actions"><a routerLink="/login">Ya tengo una cuenta</a><button class="primary" [disabled]="busy()" type="submit">{{ busy() ? 'Creando cuenta…' : 'Crear mi cuenta →' }}</button></div></form></section>
` })
export class RegisterComponent {
 private auth = inject(AuthService); private router = inject(Router); busy = signal(false); error = signal(''); profile = profileForm();
 credentials = new FormGroup({ email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(254)] }), password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(12), Validators.maxLength(128)] }) });
 async submit() { if(this.busy()) return; if (this.profile.invalid || this.credentials.invalid) { this.profile.markAllAsTouched(); this.credentials.markAllAsTouched(); this.error.set('Revisa los campos obligatorios, el correo y la contraseña (mínimo 12 caracteres).'); return; } this.busy.set(true); this.error.set(''); try { await this.auth.register({ ...profileInput(this.profile), ...this.credentials.getRawValue() }); await this.router.navigate(['/']); } catch(e) { this.error.set(errorMessage(e)); } finally { this.busy.set(false); } }
}
