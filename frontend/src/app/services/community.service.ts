import { inject, Injectable } from '@angular/core';
import { HttpClient,HttpParams } from '@angular/common/http';
import { Page } from './discussions.service';
import { firstValueFrom } from 'rxjs';
import { Profile } from './auth.service';
export interface Ndc {isProvisional?:boolean;id:string;name:string;country:string;institution:string;description:string;website:string|null;createdAt:string;_count:{members:number};members?:Profile[]}
export type NdcInput=Pick<Ndc,'name'|'country'|'institution'|'description'|'website'>;
@Injectable({providedIn:'root'}) export class CommunityService {
 private http=inject(HttpClient);
 members(filters:Record<string,string|number>={}){let params=new HttpParams();for(const[k,v]of Object.entries(filters))if(v!=='')params=params.set(k,String(v));return firstValueFrom(this.http.get<Page<Profile>>('/api/users',{params}));}
 list(){return firstValueFrom(this.http.get<Ndc[]>('/api/ndcs'));}
 options(){return firstValueFrom(this.http.get<Pick<Ndc,'id'|'name'|'country'>[]>('/api/ndcs/options'));}
 detail(id:string){return firstValueFrom(this.http.get<Ndc>('/api/ndcs/'+encodeURIComponent(id)));}
 save(data:NdcInput,id?:string){return firstValueFrom(id?this.http.patch<Ndc>('/api/ndcs/'+id,data):this.http.post<Ndc>('/api/ndcs',data));}
 assign(userId:string,ndcId:string|null){return firstValueFrom(this.http.patch('/api/ndcs/members/'+encodeURIComponent(userId),{ndcId}));}
}
