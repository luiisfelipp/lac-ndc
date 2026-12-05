import {TranslatePipe} from '../i18n/translate.pipe';
import {Component,inject,input,output,signal,OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CommunityService,Ndc,NdcInput} from '../services/community.service';
import {errorMessage} from '../services/auth.service';
@Component({selector:'lac-ndc-form',imports: [TranslatePipe, FormsModule],template:`<section class="card editor"><h2>{{ (ndc()?'Editar NDC':'Nuevo NDC') | translate }}</h2><form #form="ngForm" (ngSubmit)="form.valid&&save()"><div class="form-grid"><label>{{ "Nombre *" | translate }}<input name="name" [(ngModel)]="data.name" required minlength="2" maxlength="180"></label><label>{{ "País *" | translate }}<input name="country" [(ngModel)]="data.country" required minlength="2" maxlength="100"></label><label class="full">{{ "Institución *" | translate }}<input name="institution" [(ngModel)]="data.institution" required minlength="2" maxlength="180"></label><label class="full">{{ "Descripción *" | translate }}<textarea name="description" [(ngModel)]="data.description" required maxlength="3000" rows="4"></textarea></label><label class="full">{{ "Sitio web" | translate }}<input type="url" name="website" [(ngModel)]="data.website" maxlength="2048" [attr.placeholder]="&quot;https://…&quot; | translate"></label></div>@if(error()){<p class="error" role="alert">{{ (error()) | translate }}</p>}<button class="primary" [disabled]="busy()||form.invalid">{{ (busy()?'Guardando…':'Guardar NDC') | translate }}</button></form></section>`})
export class NdcFormComponent implements OnInit {
 ndc=input<Ndc>();saved=output<void>();private api=inject(CommunityService);data:NdcInput={name:'',country:'',institution:'',description:'',website:null};busy=signal(false);error=signal('');
 ngOnInit(){const n=this.ndc();if(n)this.data={name:n.name,country:n.country,institution:n.institution,description:n.description,website:n.website};}
 async save(){if(this.busy())return;this.busy.set(true);this.error.set('');try{await this.api.save({...this.data,website:this.data.website||null},this.ndc()?.id);this.saved.emit();}catch(e){this.error.set(errorMessage(e));}finally{this.busy.set(false);}}
}
