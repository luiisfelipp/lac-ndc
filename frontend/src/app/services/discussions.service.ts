import {inject,Injectable} from '@angular/core';
import {HttpClient,HttpParams} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
export const categories=[['SEISMOLOGY','Seismology'],['HYDROACOUSTICS','Hydroacoustics'],['INFRASOUND','Infrasound'],['RADIONUCLIDE','Radionuclide'],['SOFTWARE_IT','Software & IT'],['DATA_ANALYSIS','Data Analysis'],['TRAINING','Training'],['GENERAL','General']] as const;
export const categoryName=(id:string)=>categories.find(c=>c[0]===id)?.[1]||id;
export interface Author{id:string;fullName:string;avatarUrl:string|null}
export interface Discussion{id:string;title:string;content:string;category:string;tags:string[];authorId:string;author:Author;createdAt:string;updatedAt:string;acceptedAnswerId:string|null;likedByMe:boolean;_count:{likes:number;comments:number}}
export interface Comment{id:string;content:string;authorId:string;author:Author;createdAt:string;parentId:string|null;parent?:{id:string;author:Author}|null}
export interface Page<T>{items:T[];total:number;page:number;limit:number}
export type PostInput=Pick<Discussion,'title'|'content'|'category'|'tags'>;
@Injectable({providedIn:'root'})export class DiscussionsService{
 private http=inject(HttpClient);
 list(filters:Record<string,string|number>={}){let params=new HttpParams();for(const[k,v]of Object.entries(filters))if(v!==''&&v!==undefined)params=params.set(k,String(v));return firstValueFrom(this.http.get<Page<Discussion>>('/api/posts',{params}));}
 detail(id:string){return firstValueFrom(this.http.get<Discussion>('/api/posts/'+id));}
 save(data:PostInput,id?:string){return firstValueFrom(id?this.http.patch<{id:string}>('/api/posts/'+id,data):this.http.post<{id:string}>('/api/posts',data));}
 remove(id:string){return firstValueFrom(this.http.delete('/api/posts/'+id,{body:{}}));}
 like(p:Discussion){return firstValueFrom(p.likedByMe?this.http.delete<Discussion>(`/api/posts/${p.id}/like`,{body:{}}):this.http.put<Discussion>(`/api/posts/${p.id}/like`,{}));}
 comments(id:string){return firstValueFrom(this.http.get<Comment[]>(`/api/posts/${id}/comments`));}
 comment(id:string,content:string,parentId:string|null){return firstValueFrom(this.http.post<Comment>(`/api/posts/${id}/comments`,{content,parentId}));}
 removeComment(id:string){return firstValueFrom(this.http.delete('/api/comments/'+id,{body:{}}));}
 accept(id:string,commentId:string|null){return firstValueFrom(this.http.put<Discussion>(`/api/posts/${id}/accepted-answer`,{commentId}));}
}
