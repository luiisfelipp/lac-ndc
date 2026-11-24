import {TestBed} from '@angular/core/testing';
import {signal} from '@angular/core';
import {describe,it,expect,vi} from 'vitest';
import {OnboardingComponent} from './onboarding.component';
import {OnboardingService} from '../services/onboarding.service';
import {AuthService} from '../services/auth.service';
import {CommunityService} from '../services/community.service';
const steps=[0,1].map(position=>({id:'s'+position,position,title:'Learning step '+position,objective:'Practice objective',evidencePrompt:'Show practice evidence',resourceUrl:'https://www.ctbto.org/',accessNote:'Public reference',reviewDays:30}));
const path={id:'p',slug:'pilot-v1',title:'Analyst pilot',description:'Institutional validation required.',technicalRole:'NDC_ANALYST',steps};
async function render(approved=false,admin=false){
 const enrollment={id:'e',userId:'u',user:{id:'u',fullName:'Learner'},path,evidence:[],progress:{approved:approved?1:0,current:0,total:2,reviewDue:approved?1:0,steps:steps.map((s,i)=>({stepId:s.id,approved:approved&&i===0,reviewDue:approved&&i===0,pending:false,reviewDueAt:null}))}};
 const api={paths:()=>Promise.resolve([path]),mine:()=>Promise.resolve([enrollment]),team:()=>Promise.resolve([enrollment]),submit:vi.fn().mockResolvedValue({})};
 TestBed.configureTestingModule({imports:[OnboardingComponent],providers:[{provide:OnboardingService,useValue:api},{provide:AuthService,useValue:{user:signal({id:'u',role:admin?'ADMIN':'USER'})}},{provide:CommunityService,useValue:{}}]});const f=TestBed.createComponent(OnboardingComponent);await f.whenStable();f.detectChanges();return {f,api,enrollment};
}
describe('Onboarding learner interface',()=>{
 it('locks later steps and does not expose team management to normal users',async()=>{const{f,enrollment}=await render();expect(f.componentInstance.canSubmit(enrollment,0)).toBe(true);expect(f.componentInstance.canSubmit(enrollment,1)).toBe(false);expect(f.nativeElement.textContent).not.toContain('Gestión del aprendizaje');expect(f.nativeElement.textContent).toContain('No es un currículo');});
 it('allows reassessment without treating expired competency as current',async()=>{const{f,enrollment}=await render(true);expect(f.componentInstance.canSubmit(enrollment,0)).toBe(true);expect(f.componentInstance.canSubmit(enrollment,1)).toBe(false);expect(f.nativeElement.textContent).toContain('Reevaluación pendiente');});
 it('submits evidence through the form without granting self-approval',async()=>{const{f,api}=await render();const textarea=f.nativeElement.querySelector('.learning-step textarea') as HTMLTextAreaElement;textarea.value='Supervised practice description';textarea.dispatchEvent(new Event('input',{bubbles:true}));await f.whenStable();const form=f.nativeElement.querySelector('.learning-step form') as HTMLFormElement;form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await f.whenStable();expect(api.submit).toHaveBeenCalledWith('e','s0','Supervised practice description');expect(f.nativeElement.textContent).not.toContain('Aprobar competencia');});
});