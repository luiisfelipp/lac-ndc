import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {describe,it,expect,beforeEach,afterEach} from 'vitest';
import {AuthService,Profile,ProfileInput} from './auth.service';
describe('Profile photo state and normal profile saves',()=>{
 let auth:AuthService,http:HttpTestingController;
 const profile={id:'user',fullName:'Test user',country:'Chile',position:'',institution:'',avatarUrl:'https://example.org/old.jpg',biography:'',expertise:[],technologies:[],interests:[],createdAt:'2026-01-01T00:00:00Z'} as Profile;
 beforeEach(()=>{TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});auth=TestBed.inject(AuthService);http=TestBed.inject(HttpTestingController);auth.user.set(profile);});
 afterEach(()=>http.verify());
 it('updates the image without replacing other current user data',async()=>{
  const pending=auth.uploadProfilePhoto('encoded');http.expectOne('/api/users/me/photo').flush({avatarUrl:'/api/users/user/photo?v=new'});
  expect(await pending).toBe('/api/users/user/photo?v=new');expect(auth.user()?.fullName).toBe(profile.fullName);expect(auth.user()?.avatarUrl).toBe('/api/users/user/photo?v=new');
 });
 it('never sends a stale form image with professional profile changes',async()=>{
  auth.user.set({...profile,avatarUrl:'/api/users/user/photo?v=new'});
  const pending=auth.save({...profile,biography:'Edited'} as ProfileInput);
  const request=http.expectOne('/api/users/me');expect(request.request.body.avatarUrl).toBeUndefined();
  request.flush({...profile,biography:'Edited',avatarUrl:'/api/users/user/photo?v=new'});await pending;
  expect(auth.user()?.avatarUrl).toBe('/api/users/user/photo?v=new');expect(auth.user()?.biography).toBe('Edited');
 });
 it('keeps a photo that completes while a profile save is in flight',async()=>{
  const save=auth.save(profile as ProfileInput),request=http.expectOne('/api/users/me');
  const photo=auth.uploadProfilePhoto('encoded');http.expectOne('/api/users/me/photo').flush({avatarUrl:'/api/users/user/photo?v=new'});await photo;
  request.flush({...profile,biography:'Saved',avatarUrl:'https://example.org/old.jpg'});await save;
  expect(auth.user()?.avatarUrl).toBe('/api/users/user/photo?v=new');
 });
});
