import {TranslatePipe} from '../i18n/translate.pipe';
import {Component,inject,output,signal,InjectionToken} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {AuthService,errorMessage} from '../services/auth.service';
import {prepareProfilePhoto} from './profile-photo-image';
export const PROFILE_PHOTO_PREPARER = new InjectionToken<(file:File)=>Promise<string>>('profile-photo-preparer',{providedIn:'root',factory:()=>prepareProfilePhoto});
@Component({imports:[TranslatePipe],selector:'lac-profile-photo',template:`
 <label>{{ "Subir foto de perfil (opcional)" | translate }}<input type="file" accept="image/jpeg,image/png,image/webp" [disabled]="busy()" (change)="select($event)"><small>{{ "JPEG, PNG o WebP, hasta 5 MB. La foto será visible para otros miembros que hayan iniciado sesión." | translate }}</small></label>
 @if(busy()){<p role="status" class="small muted">{{ "Preparando y guardando la foto…" | translate }}</p>}
 @if(error()){<p role="alert" class="error">{{ (error()) | translate }}</p>}
 @if(success()){<p role="status" class="success">{{ "Foto actualizada. No necesitas volver a guardarla." | translate }}</p>}
 `,styles:[`:host{display:block;grid-column:1/-1}input[type=file]{font-size:14px}small{font-size:12px}`]})
export class ProfilePhotoComponent {
 private auth=inject(AuthService);private prepare=inject(PROFILE_PHOTO_PREPARER);uploaded=output<string>();busy=signal(false);error=signal('');success=signal(false);
 async select(event:Event){
  const input=event.target as HTMLInputElement,file=input.files?.[0];if(!file||this.busy())return;
  this.busy.set(true);this.error.set('');this.success.set(false);
  try{const imageBase64=await this.prepare(file);const avatarUrl=await this.auth.uploadProfilePhoto(imageBase64);this.uploaded.emit(avatarUrl);this.success.set(true);}
  catch(e){this.error.set(e instanceof Error&&!(e instanceof HttpErrorResponse)?e.message:errorMessage(e));}
  finally{input.value='';this.busy.set(false);}
 }
}
