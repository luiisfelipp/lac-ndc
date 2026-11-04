import {TestBed} from '@angular/core/testing';
import {signal} from '@angular/core';
import {describe,it,expect,vi} from 'vitest';
import {ProfileComponent} from './profile.component';
import {AuthService} from '../services/auth.service';
import {CommunityService} from '../services/community.service';
describe('Profile submit',()=>{
 it('saves the professional form when its submit event fires',async()=>{
  const user={id:'u',fullName:'Ana Pérez',country:'Chile',position:'Analyst',institution:'Test',avatarUrl:null,biography:'',expertise:['Seismology'],technologies:[],interests:[],ndcId:null,createdAt:'2026-01-01T00:00:00Z',email:'ana@example.org',role:'USER'},save=vi.fn().mockResolvedValue(undefined);
  TestBed.configureTestingModule({imports:[ProfileComponent],providers:[{provide:AuthService,useValue:{user:signal(user),save}},{provide:CommunityService,useValue:{options:()=>Promise.resolve([])}}]});
  const fixture=TestBed.createComponent(ProfileComponent);await fixture.whenStable();fixture.detectChanges();fixture.componentInstance.form.controls.biography.setValue('Updated professional biography');
  (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await fixture.whenStable();fixture.detectChanges();
  expect(save).toHaveBeenCalledWith(expect.objectContaining({biography:'Updated professional biography',ndcId:null,expertise:['Seismology']}));expect(fixture.nativeElement.textContent).toContain('Perfil actualizado correctamente.');
 });
});
