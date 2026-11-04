import {inject,Injectable} from '@angular/core';
import {HttpClient,HttpParams} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
import {Author,Page} from './discussions.service';
export const modes=[['ONLINE','Online'],['ONSITE','Presencial'],['HYBRID','Híbrida']] as const;
export const modeName=(mode:string)=>modes.find(m=>m[0]===mode)?.[1]||mode;
export interface Training{id:string;title:string;description:string;startsAt:string;timeSpecified:boolean;mode:string;institution:string;registrationUrl:string|null;creatorId:string;creator:Author;createdAt:string;updatedAt:string}
export type TrainingInput=Pick<Training,'title'|'description'|'startsAt'|'timeSpecified'|'mode'|'institution'|'registrationUrl'>;
@Injectable({providedIn:'root'})export class TrainingsService{
 private http=inject(HttpClient);
 list(filters:Record<string,string|number>={}){let params=new HttpParams();for(const[k,v]of Object.entries(filters))if(v!=='')params=params.set(k,String(v));return firstValueFrom(this.http.get<Page<Training>>('/api/trainings',{params}));}
 save(data:TrainingInput,id?:string){return firstValueFrom(id?this.http.patch<Training>('/api/trainings/'+id,data):this.http.post<Training>('/api/trainings',data));}
 remove(id:string){return firstValueFrom(this.http.delete('/api/trainings/'+id,{body:{}}));}
}
