import {TestBed} from '@angular/core/testing';
import {provideRouter,ActivatedRoute,convertToParamMap} from '@angular/router';
import {of} from 'rxjs';
import {signal} from '@angular/core';
import {describe,it,expect} from 'vitest';
import {MemberComponent} from './member.component';
import {MemberDirectoryComponent} from '../shared/member-directory.component';
import {NdcComponent} from './ndc.component';
import {AuthService} from '../services/auth.service';
import {CommunityService} from '../services/community.service';
const member={id:'p',fullName:'Provisional member',country:'Chile',institution:'Declared institution',position:'',avatarUrl:null,biography:'Pending validation.',expertise:[],technologies:[],interests:[],createdAt:'2026-11-17T00:00:00Z',isProvisional:true,ndc:{id:'n',name:'National group',country:'Chile',isProvisional:true}};
function configure(){TestBed.configureTestingModule({providers:[provideRouter([]),{provide:ActivatedRoute,useValue:{paramMap:of(convertToParamMap({id:'p'})),snapshot:{paramMap:convertToParamMap({id:'p'})}}},{provide:AuthService,useValue:{user:signal({id:'viewer',role:'USER'}),profile:()=>Promise.resolve(member)}},{provide:CommunityService,useValue:{members:()=>Promise.resolve({items:[member],total:1,page:1,limit:12}),detail:()=>Promise.resolve({id:'n',name:'Provisional national group',country:'Chile',institution:'To confirm',description:'A provisional national group',isProvisional:true,members:[member],_count:{members:1}})}}]});}
describe('Provisional membership labels',()=>{
 it('labels imported people in the public directory',async()=>{configure();const f=TestBed.createComponent(MemberDirectoryComponent);await f.whenStable();f.detectChanges();expect(f.nativeElement.textContent).toContain('Afiliación pendiente de validación');});
 it('distinguishes import date from joining the authenticated community',async()=>{configure();const f=TestBed.createComponent(MemberComponent);await f.whenStable();f.detectChanges();expect(f.nativeElement.textContent).toContain('Este perfil no tiene acceso habilitado');expect(f.nativeElement.textContent).toContain('Perfil incorporado el');expect(f.nativeElement.textContent).not.toContain('Miembro desde');});
 it('marks national group and individual memberships as unconfirmed',async()=>{configure();const f=TestBed.createComponent(NdcComponent);await f.whenStable();f.detectChanges();expect(f.nativeElement.textContent).toContain('Agrupación nacional provisional');expect(f.nativeElement.textContent).toContain('Miembro provisional');});
});