import { Component, input, inject, signal } from '@angular/core';
import { CommunityService } from '../services/community.service';
import { errorMessage } from '../services/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProfilePhotoComponent } from './profile-photo.component';
import { ProfileInput } from '../services/auth.service';
export function profileForm() {
 return new FormGroup({
  ndcId: new FormControl('', {nonNullable:true}),
  fullName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)] }),
  country: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)] }),
  position: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(120)] }),
  institution: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(180)] }),
  avatarUrl: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(2048), Validators.pattern(/^(https:\/\/[^\s]+|\/api\/users\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/photo\?v=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i)] }),
  biography: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(2000)] }),
  expertise: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(914)] }),
  technologies: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(914)] }),
  interests: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(914)] })
 });
}
export function profileInput(form: ReturnType<typeof profileForm>): ProfileInput {
 const raw = form.getRawValue();
 const list = (s: string) => [...new Set(s.split(',').map(v => v.trim()).filter(Boolean))];
 return { ...raw, ndcId:raw.ndcId||null, fullName: raw.fullName.trim(), country: raw.country.trim(), avatarUrl: raw.avatarUrl || null, expertise: list(raw.expertise), technologies: list(raw.technologies), interests: list(raw.interests) };
}
@Component({ selector: 'lac-profile-form', imports: [ReactiveFormsModule, ProfilePhotoComponent], template: `
 <div [formGroup]="form()" class="form-grid">
 <label class="full">Afiliación a un CND (opcional)<select formControlName="ndcId"><option value="">Sin CND asignado</option>@for(ndc of ndcs();track ndc.id){<option [value]="ndc.id">{{ndc.name}} · {{ndc.country}}</option>}</select><small>Opcional. Puedes indicar un CND después de crear tu cuenta; esta afiliación no concede permisos.</small></label>
 @if(ndcError()){<p class="error full" role="alert">{{ndcError()}} <button type="button" (click)="loadNdcs()">Reintentar</button></p>}
 <label>Nombre completo <span>*</span><input formControlName="fullName" autocomplete="name" maxlength="120" required></label>
 <label>País <span>*</span><input formControlName="country" autocomplete="country-name" maxlength="100" required></label>
 <label>Cargo<input formControlName="position" autocomplete="organization-title" maxlength="120"></label>
 <label>Institución (opcional)<input formControlName="institution" autocomplete="organization" maxlength="180"></label>
 <lac-profile-photo (uploaded)="form().controls.avatarUrl.setValue($event)"/>
 <label class="full">Biografía<textarea formControlName="biography" rows="4" maxlength="2000" placeholder="Cuéntale a la red sobre tu trabajo y experiencia."></textarea></label>
 <label class="full">Áreas de expertise<input formControlName="expertise" placeholder="Sismología, análisis de datos"><small>Separa los elementos con comas. Hasta 15 por campo, de 60 caracteres cada uno.</small></label>
 <label>Tecnologías<input formControlName="technologies" placeholder="Python, SeisComP"></label>
 <label>Áreas de trabajo o interés<input formControlName="interests" placeholder="Monitoreo, cooperación regional"></label>
 </div>
 @if (form().invalid && form().touched) { <p class="error" role="alert">Revisa los campos: nombre y país requieren al menos 2 caracteres; la foto debe ser válida.</p> }
` })
export class ProfileFormComponent {
 form = input.required<ReturnType<typeof profileForm>>(); private community=inject(CommunityService); ndcs=signal<Awaited<ReturnType<CommunityService['options']>>>([]);ndcError=signal('');
 constructor(){void this.loadNdcs();}
 async loadNdcs(){this.ndcError.set('');try{this.ndcs.set(await this.community.options());}catch(e){this.ndcError.set(errorMessage(e));}}
}
