import {TranslatePipe} from '../i18n/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, errorMessage } from '../services/auth.service';
import { profileForm, profileInput } from '../shared/profile-form.component';
import { workAreas } from '../shared/work-areas';
@Component({ imports: [TranslatePipe, ReactiveFormsModule, RouterLink], template: `
 <section class="page-heading"><div class="eyebrow">{{ "LAC CTBT COMMUNITY" | translate }}</div><h1>{{ "Tu experiencia tiene un lugar aquí." | translate }}</h1><p>{{ "Participa en la comunidad CTBT de Latinoamérica y el Caribe. No necesitas pertenecer a un CND." | translate }}</p></section>
 @if(pending()){<section class="card editor"><h2>{{ "Solicitud pendiente de aprobación" | translate }}</h2><p role="status">{{ "Tu solicitud fue recibida. Un administrador verificará tu identidad antes de activar el perfil existente. Tras la aprobación podrás iniciar sesión con la contraseña que elegiste. No necesitas registrarte otra vez." | translate }}</p><a routerLink="/login">{{ "Iniciar sesión" | translate }}</a></section>}@else{<section class="editor card registration"><form [formGroup]="credentials" (ngSubmit)="submit()">
 <h2>{{ "Crea tu cuenta" | translate }}</h2><p class="muted">{{ "Los campos con * son obligatorios. Puedes completar el resto de tu perfil después." | translate }}</p>
 <div class="form-grid">
 <label>{{ "Correo electrónico *" | translate }}<input type="email" formControlName="email" autocomplete="email" required maxlength="254"></label>
 <label>{{ "Contraseña *" | translate }}<input [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="new-password" aria-describedby="password-help" minlength="12" maxlength="128" required><small id="password-help">{{ "Usa al menos 12 caracteres." | translate }}</small><button class="password-toggle" type="button" (click)="showPassword.set(!showPassword())" [attr.aria-pressed]="showPassword()">{{ (showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña') | translate }}</button></label>
 </div>
 <div [formGroup]="profile" class="form-grid">
 <label>{{ "Nombre completo *" | translate }}<input formControlName="fullName" autocomplete="name" maxlength="120" required></label>
 <label>{{ "País *" | translate }}<input formControlName="country" autocomplete="country-name" maxlength="100" required></label>
 <label>{{ "Institución (opcional)" | translate }}<input formControlName="institution" autocomplete="organization" maxlength="180"></label>
 <label>{{ "Cargo o función (opcional)" | translate }}<input formControlName="position" autocomplete="organization-title" maxlength="120"></label>
 </div>
 <fieldset class="registration-areas"><legend>{{ "Áreas de trabajo o interés (opcional)" | translate }}</legend><p class="muted">{{ "Puedes seleccionar varias. Estos intereses no acreditan una función ni conceden permisos adicionales." | translate }}</p><div class="area-options">@for(area of workAreas;track area){<label><input type="checkbox" [checked]="areas.value.includes(area)" (change)="toggleArea(area,$event)"><span>{{ (area) | translate }}</span></label>}</div></fieldset>
 <p class="info-note">{{ "Otros miembros autenticados podrán ver tu nombre, país, institución, cargo y áreas de interés, además de los datos profesionales que añadas después. Tu correo y contraseña no se muestran en el directorio." | translate }}</p>
 <p class="muted registration-later">{{ "La foto y la biografía se completan después de crear la cuenta, en Mi perfil." | translate }}</p>
 @if (error()) { <p class="error" role="alert">{{ (error()) | translate }}</p> }
 <div class="form-actions"><a routerLink="/login">{{ "Ya tengo una cuenta" | translate }}</a><button class="primary" [disabled]="busy()" type="submit">{{ (busy() ? 'Creando cuenta…' : 'Crear mi cuenta') | translate }}</button></div>
 </form></section>}
`,styles:[`
 .registration>form>h2{margin-bottom:.75rem}.registration>form>p,.registration-later{font-size:1rem}.password-toggle{align-self:flex-start;border:0;background:transparent;color:var(--teal);padding:.25rem 0;font-size:.9rem;text-decoration:underline}.registration-areas{border:1px solid var(--line);border-radius:10px;padding:1.25rem;margin:1rem 0 1.5rem;min-width:0}.registration-areas legend{font-weight:600;font-size:1rem;padding:0 .4rem}.registration-areas p{font-size:.95rem;margin-bottom:1rem}.area-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem 1.25rem}.area-options label{display:flex;flex-direction:row;align-items:flex-start;gap:.65rem;margin:0;font-size:.95rem;font-weight:400;cursor:pointer}.area-options input{width:1.1rem;height:1.1rem;flex-shrink:0;margin-top:.1rem;accent-color:var(--teal)}.area-options label span{color:var(--ink);line-height:1.5}@media(max-width:680px){.area-options{grid-template-columns:1fr}.registration-areas{padding:1rem}}
`] })
export class RegisterComponent {
 private auth = inject(AuthService); private router = inject(Router);
 readonly workAreas = workAreas;
 pending=signal(false); busy = signal(false); error = signal(''); showPassword = signal(false); profile = profileForm();
 areas = new FormControl<string[]>([], {nonNullable:true});
 credentials = new FormGroup({email:new FormControl('', {nonNullable:true,validators:[Validators.required,Validators.email,Validators.maxLength(254)]}),password:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.minLength(12),Validators.maxLength(128),Validators.pattern(/\S/)]})});
 toggleArea(area: string, event: Event) {
  const selected = (event.target as HTMLInputElement).checked;
  this.areas.setValue(selected ? [...new Set([...this.areas.value,area])] : this.areas.value.filter(item=>item!==area));
 }
 async submit() {
  if(this.busy()) return;
  if(this.profile.invalid || this.credentials.invalid) {this.profile.markAllAsTouched();this.credentials.markAllAsTouched();this.error.set('Revisa nombre, país, correo y contraseña. Usa al menos 12 caracteres en tu contraseña.');return;}
  this.busy.set(true);this.error.set('');
  try {
   const result=await this.auth.register({...profileInput(this.profile),...this.credentials.getRawValue(),ndcId:null,avatarUrl:null,biography:'',interests:[...this.areas.value]});
   if(result==='pending'){this.pending.set(true);this.credentials.controls.password.reset();return;}
   await this.router.navigate(['/']);
  }catch(e){this.error.set(errorMessage(e));}finally{this.busy.set(false);}
 }
}
