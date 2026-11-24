import {inject,Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
export const technicalRoles=[['NDC_ANALYST','Analista NDC'],['STATION_OPERATOR','Operador de estación'],['STATION_MANAGER','Gestor de estación']];
export interface LearningStep {id:string;position:number;title:string;objective:string;evidencePrompt:string;resourceUrl:string;accessNote:string;reviewDays:number|null}
export interface LearningPath {id:string;slug:string;title:string;description:string;technicalRole:string;steps:LearningStep[]}
export interface LearningEvidence {id:string;stepId:string;evidence:string;status:string;feedback:string|null;submittedAt:string;reviewedAt:string|null;reviewer:{id:string;fullName:string}|null}
export interface Enrollment {id:string;userId:string;user:{id:string;fullName:string};path:LearningPath;evidence:LearningEvidence[];progress:{approved:number;current:number;total:number;reviewDue:number;steps:{stepId:string;approved:boolean;reviewDue:boolean;reviewDueAt:string|null;pending:boolean}[]}}
@Injectable({providedIn:'root'}) export class OnboardingService {
 private http=inject(HttpClient);
 paths(){return firstValueFrom(this.http.get<LearningPath[]>('/api/onboarding/paths'));}
 mine(){return firstValueFrom(this.http.get<Enrollment[]>('/api/onboarding/enrollments'));}
 team(){return firstValueFrom(this.http.get<Enrollment[]>('/api/onboarding/team'));}
 enroll(pathId:string,userId?:string){return firstValueFrom(this.http.post('/api/onboarding/enrollments',{pathId,...(userId?{userId}:{})}));}
 submit(enrollmentId:string,stepId:string,evidence:string){return firstValueFrom(this.http.post(`/api/onboarding/enrollments/${enrollmentId}/evidence`,{stepId,evidence}));}
 review(id:string,status:string,feedback:string){return firstValueFrom(this.http.post(`/api/onboarding/evidence/${id}/review`,{status,feedback}));}
 create(data:unknown){return firstValueFrom(this.http.post('/api/onboarding/paths',data));}
}