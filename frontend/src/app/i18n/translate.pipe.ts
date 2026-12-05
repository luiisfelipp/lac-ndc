import {inject,Pipe,PipeTransform} from '@angular/core';
import {LanguageService} from './language.service';
@Pipe({name:'translate',pure:false})
export class TranslatePipe implements PipeTransform {
 private language=inject(LanguageService);
 transform(value:unknown,automatic=false):any{return this.language.text(value,automatic);}
}
