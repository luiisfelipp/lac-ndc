import {TestBed} from '@angular/core/testing';
import {provideRouter,Router} from '@angular/router';
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {RegisterComponent} from './register.component';
import {AuthService} from '../services/auth.service';
import {CommunityService} from '../services/community.service';

describe('Inclusive account registration',()=>{
 const auth={register:vi.fn()},community={options:vi.fn()};
 beforeEach(()=>{
  auth.register.mockReset().mockResolvedValue(undefined);community.options.mockReset();
  TestBed.configureTestingModule({imports:[RegisterComponent],providers:[provideRouter([]),{provide:AuthService,useValue:auth},{provide:CommunityService,useValue:community}]});
 });
 it('does not show or fetch an NDC selector, photo or biography during signup',()=>{
  const f=TestBed.createComponent(RegisterComponent);f.detectChanges();const el=f.nativeElement as HTMLElement;
  expect(el.querySelector('select')).toBeNull();expect(el.querySelector('textarea')).toBeNull();expect(el.querySelector('input[type="file"]')).toBeNull();
  expect(el.querySelector('[formControlName="avatarUrl"]')).toBeNull();expect(community.options).not.toHaveBeenCalled();
  expect(el.textContent).toContain('No necesitas pertenecer a un CND');expect(el.textContent).toContain('Tu correo y contraseña no se muestran');
 });
 for(const scenario of [{name:'Diplomatic representative',area:'Diplomacia y autoridades nacionales',institution:''},{name:'Technical supplier',area:'Provisión y soporte técnico',institution:'Technical services'}]){
  it('registers '+scenario.name+' without an NDC',async()=>{
   const f=TestBed.createComponent(RegisterComponent);const c=f.componentInstance;f.detectChanges();
   c.credentials.setValue({email:'example@example.org',password:'test-password-long'});c.profile.patchValue({fullName:scenario.name,country:'Chile',institution:scenario.institution});
   const el=f.nativeElement as HTMLElement;const label=Array.from(el.querySelectorAll('.area-options label')).find(x=>x.textContent?.trim()===scenario.area)!;
   (label.querySelector('input') as HTMLInputElement).click();
   await c.submit();
   expect(auth.register).toHaveBeenCalledWith(expect.objectContaining({ndcId:null,institution:scenario.institution,interests:[scenario.area],avatarUrl:null,biography:'',expertise:[],technologies:[]}));
  });
 }
 it('preserves multiple selected interests in the signup payload',async()=>{
  const f=TestBed.createComponent(RegisterComponent);const c=f.componentInstance;f.detectChanges();
  c.credentials.setValue({email:'example@example.org',password:'test-password-long'});c.profile.patchValue({fullName:'Community participant',country:'Uruguay'});
  const options=(f.nativeElement as HTMLElement).querySelectorAll('.area-options input');(options[3] as HTMLInputElement).click();(options[5] as HTMLInputElement).click();
  await c.submit();expect(auth.register.mock.calls[0][0].interests).toEqual(['Diplomacia y autoridades nacionales','Ciencia y academia']);
 });
 it('shows pending approval without navigating or retaining the password',async()=>{
  auth.register.mockResolvedValue('pending');const f=TestBed.createComponent(RegisterComponent);const c=f.componentInstance;const navigate=vi.spyOn(TestBed.inject(Router),'navigate');f.detectChanges();c.credentials.setValue({email:'pending@example.org',password:'test-password-long'});c.profile.patchValue({fullName:'Pending member',country:'Chile'});await c.submit();f.detectChanges();
  expect(c.pending()).toBe(true);expect(navigate).not.toHaveBeenCalled();expect(c.credentials.controls.password.value).toBe('');expect(f.nativeElement.textContent).toContain('Solicitud pendiente de aprobación');expect(f.nativeElement.querySelector('form')).toBeNull();
 });
 it('shows the password on request without changing its value or the minimum length',()=>{
  const f=TestBed.createComponent(RegisterComponent);const c=f.componentInstance;f.detectChanges();
  const input=(f.nativeElement as HTMLElement).querySelector('[formControlName="password"]') as HTMLInputElement;
  c.credentials.controls.password.setValue('short');expect(c.credentials.controls.password.invalid).toBe(true);
  const toggle=(f.nativeElement as HTMLElement).querySelector('.password-toggle') as HTMLButtonElement;toggle.click();f.detectChanges();
  expect(input.type).toBe('text');expect(input.value).toBe('short');expect(toggle.getAttribute('aria-pressed')).toBe('true');
  c.credentials.controls.password.setValue('valid-password-long');expect(c.credentials.controls.password.valid).toBe(true);
  toggle.click();f.detectChanges();expect(input.type).toBe('password');expect(input.value).toBe('valid-password-long');
 });
});
