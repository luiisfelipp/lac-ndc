import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {beforeEach,afterEach,describe,it,expect} from 'vitest';
import {RegistrationsComponent} from './registrations.component';
import {AuthService} from '../services/auth.service';
describe('Activation request frontend',()=>{
 let http:HttpTestingController;
 beforeEach(()=>{localStorage.removeItem('lac-language');TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});http=TestBed.inject(HttpTestingController);});
 afterEach(()=>http.verify());
 it('does not establish a frontend session from a pending registration response',async()=>{
  const auth=TestBed.inject(AuthService);const result=auth.register({email:'pending@example.org',password:'long-password-value',fullName:'Pending',country:'Chile',institution:'',position:'',biography:'',avatarUrl:null,ndcId:null,expertise:[],technologies:[],interests:[]});
  http.expectOne('/api/auth/register').flush({pendingApproval:true,message:'pending'},{status:202,statusText:'Accepted'});
  expect(await result).toBe('pending');expect(auth.user()).toBeNull();expect(auth.signedIn()).toBe(false);
 });
 it('requires explicit confirmation and reloads the queue after approving',async()=>{
  const fixture=TestBed.createComponent(RegistrationsComponent);fixture.detectChanges();http.expectOne('/api/admin/registrations').flush([{id:'request',fullName:'Claimant',country:'Chile',institution:'Declared institution',requestedAt:'2026-12-05T00:00:00Z',user:{email:'pending@example.org',fullName:'Imported name',country:'Chile',institution:'Imported institution',ndc:null}}]);await fixture.whenStable();fixture.detectChanges();
  const el=fixture.nativeElement as HTMLElement;expect(el.textContent).toContain('Imported name');expect(el.textContent).toContain('Declared institution');(el.querySelector('article .primary') as HTMLButtonElement).click();fixture.detectChanges();http.expectNone('/api/admin/registrations/request/approve');expect(el.textContent).toContain('¿Confirmas que verificaste');
  (el.querySelector('article .primary') as HTMLButtonElement).click();http.expectOne('/api/admin/registrations/request/approve').flush({status:'APPROVED'});await Promise.resolve();http.expectOne('/api/admin/registrations').flush([]);await fixture.whenStable();fixture.detectChanges();expect(el.textContent).toContain('La persona ya puede iniciar sesión.');expect(el.textContent).toContain('No hay solicitudes pendientes.');
 });
});
