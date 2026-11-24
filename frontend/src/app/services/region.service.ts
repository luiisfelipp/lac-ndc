import {inject,Injectable} from '@angular/core';
import {HttpClient,HttpParams} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
import {Page} from './discussions.service';
export const regionalThemes=[['GENERAL','General'],['NETWORKING','Conexión con expertos'],['TRAINING','Capacitación'],['RESEARCH','Investigación'],['PROJECTS','Proyectos y financiamiento'],['OPERATIONS','Operación y mantenimiento'],['FOUNDATIONS','Fundamentos TPCE'],['EXCHANGE','Intercambio profesional'],['PRACTICES','Buenas prácticas'],['NEWS','Novedades'],['RESOURCES','Recursos técnicos'],['CAREERS','Oportunidades profesionales'],['MENTORING','Mentoría'],['SPANISH','Materiales en español']];
export interface Source{file:string;sha256?:string;kind?:string;sheet?:string;row?:number}
export interface Validation{id:string;revision:number;note:string;createdAt:string;validator:{id:string;fullName:string}|null}
export interface ProfileSnapshot{description:string;ndcInstitution:string|null;institutions:string[];facilities:{code:string;location:string;hostingInstitutions:string[]}[]}
export interface ProfileChange{id:string;revision:number;before:ProfileSnapshot;after:ProfileSnapshot;reason:string;sourceNote:string;createdAt:string;actor:{id:string;fullName:string}|null}
export interface CountryProfile{changeHistory?:ProfileChange[];code:string;country:string;description:string;ndcInstitution:string|null;institutions:string[];facilities:{code:string;location:string;hostingInstitutions:string[]}[];reportedNeeds:{key:string;label:string;mentions:number}[];context:{text:string;source:Source}[];sources:Source[];revision:number;validation:Validation|null;validations?:Validation[]}
export interface Baseline{metadata:{rawResponses:number;uniqueRespondents:number;institutionRows:number;uniqueFacilityRecords:number;methodology:string;responsePeriod:{from:string;to:string};priorities:{key:string;label:string;mentions:number}[];sources:Source[]};importedAt:string}
export interface RegionalContribution{id:string;kind:string;theme:string;content:string;changes:{description?:string;ndcInstitution?:string|null}|null;status:string;authorId:string|null;author:{id:string;fullName:string}|null;reviewer:{id:string;fullName:string}|null;feedback:string|null;createdAt:string;reviewedAt:string|null;profile:{code:string;country:string}|null}
@Injectable({providedIn:'root'})export class RegionService{
 private http=inject(HttpClient);
 baseline(){return firstValueFrom(this.http.get<Baseline|null>('/api/region/baseline'));}
 countries(){return firstValueFrom(this.http.get<CountryProfile[]>('/api/region/countries'));}
 country(code:string){return firstValueFrom(this.http.get<CountryProfile>('/api/region/countries/'+encodeURIComponent(code)));}
 contributions(query:Record<string,string|number>){let params=new HttpParams();for(const[k,v]of Object.entries(query))if(v!=='')params=params.set(k,String(v));return firstValueFrom(this.http.get<Page<RegionalContribution>>('/api/region/contributions',{params}));}
 contribute(data:unknown){return firstValueFrom(this.http.post('/api/region/contributions',data));}
 review(id:string,status:string,feedback:string){return firstValueFrom(this.http.post(`/api/region/contributions/${id}/review`,{status,feedback}));}
 edit(code:string,data:unknown){return firstValueFrom(this.http.patch('/api/region/countries/'+encodeURIComponent(code),data));}
 validate(code:string,expectedRevision:number,note:string){return firstValueFrom(this.http.post(`/api/region/countries/${code}/validations`,{expectedRevision,note}));}
}