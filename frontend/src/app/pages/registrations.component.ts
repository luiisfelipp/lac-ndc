import {Component,inject,signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
import {DatePipe} from '@angular/common';
import {TranslatePipe} from '../i18n/translate.pipe';
import {errorMessage} from '../services/auth.service';
interface RequestRow{id:string;fullName:string;country:string;institution:string;requestedAt:string;user:{email:string;fullName:string;country:string;institution:string;ndc:{name:string}|null};}
@Component({imports:[TranslatePipe,DatePipe],template:`
<section class="page-heading"><h1>{{'Solicitudes de activación'|translate}}</h1><p>{{'Verifica la identidad del solicitante por un canal institucional antes de aprobar. La aprobación conserva el perfil importado y habilita una cuenta de miembro, sin permisos de administrador.'|translate}}</p></section>
@if(error()){<p role="alert" class="error">{{error()|translate}}</p>}
@if(message()){<p role="status" class="success">{{message()|translate}}</p>}
@if(loading()){<p role="status">{{'Cargando solicitudes…'|translate}}</p>}@else{
@for(item of rows();track item.id){<article class="card listing-card section-spaced"><h2>{{item.fullName}}</h2><p>{{item.user.email}} · {{item.requestedAt|date:'dd/MM/yyyy HH:mm'}}</p><div class="form-grid"><section><h3>{{'Datos del solicitante'|translate}}</h3><p>{{item.fullName}} · {{item.country}}</p><p>{{item.institution}}</p></section><section><h3>{{'Perfil importado existente'|translate}}</h3><p>{{item.user.fullName}} · {{item.user.country}}</p><p>{{item.user.institution}}</p>@if(item.user.ndc){<p>{{item.user.ndc.name}}</p>}</section></div>
@if(confirming()===item.id){<p class="info-note">{{'¿Confirmas que verificaste la identidad y que corresponde activar este perfil?'|translate}}</p><div class="actions"><button class="primary" [disabled]="busy()" (click)="review(item.id,true)">{{'Confirmar activación'|translate}}</button><button class="secondary" [disabled]="busy()" (click)="confirming.set('')">{{'Cancelar'|translate}}</button></div>}@else{<div class="actions"><button class="primary" [disabled]="busy()" (click)="confirming.set(item.id)">{{'Aprobar activación'|translate}}</button><button class="secondary" [disabled]="busy()" (click)="review(item.id,false)">{{'Rechazar solicitud'|translate}}</button></div>}</article>
}@empty{<p>{{'No hay solicitudes pendientes.'|translate}}</p>}}
<button class="secondary section-spaced" [disabled]="busy()||loading()" (click)="load()">{{'Actualizar'|translate}}</button>
`})export class RegistrationsComponent{
 private http=inject(HttpClient);rows=signal<RequestRow[]>([]);loading=signal(false);busy=signal(false);error=signal('');message=signal('');confirming=signal('');
 constructor(){void this.load();}
 async load(){this.loading.set(true);this.error.set('');try{this.rows.set(await firstValueFrom(this.http.get<RequestRow[]>('/api/admin/registrations')));}catch(e){this.error.set(errorMessage(e));}finally{this.loading.set(false);}}
 async review(id:string,approve:boolean){if(this.busy())return;this.busy.set(true);this.message.set('');this.error.set('');try{await firstValueFrom(this.http.post('/api/admin/registrations/'+id+(approve?'/approve':'/reject'),{}));this.confirming.set('');await this.load();this.message.set(approve?'Perfil activado. La persona ya puede iniciar sesión.':'Solicitud rechazada. El perfil continúa provisional.');}catch(e){this.error.set(errorMessage(e));}finally{this.busy.set(false);}}
}
