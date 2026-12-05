import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {routes} from '../core/routes';
import {RegisterComponent} from '../pages/register.component';
import {ProfileComponent} from '../pages/profile.component';
import {AuthService} from '../services/auth.service';
import {AppComponent} from '../app.component';
import {LanguageService,TRANSLATION_PLATFORM} from './language.service';
import {TranslatePipe} from './translate.pipe';
@Component({imports:[TranslatePipe],template:`<p>{{text|translate:true}}</p><input [value]="text">`})class ProseFixture{text='Texto nuevo de prueba';}

describe('Bilingual navigation and form preservation',()=>{
 let language:LanguageService,http:HttpTestingController;
 beforeEach(()=>{localStorage.removeItem('lac-language');TestBed.configureTestingModule({providers:[provideRouter(routes),provideHttpClient(),provideHttpClientTesting(),{provide:TRANSLATION_PLATFORM,useValue:{}}]});language=TestBed.inject(LanguageService);http=TestBed.inject(HttpTestingController);});
 afterEach(()=>{http.verify();TestBed.resetTestingModule();localStorage.removeItem('lac-language');document.documentElement.lang='es';});
 async function visit(url:string){const harness=await RouterTestingHarness.create();const pending=harness.navigateByUrl(url);const probe=await vi.waitFor(()=>http.expectOne('/api/users/me'));probe.flush(null,{status:401,statusText:'Unauthorized'});await pending;harness.detectChanges();return harness;}
 it('translates public pages and keeps English while navigating',async()=>{
  language.select('en');const harness=await visit('/');expect(harness.routeNativeElement?.textContent).toContain('Knowledge grows when we share it.');
  await harness.navigateByUrl('/about');harness.detectChanges();expect(harness.routeNativeElement?.textContent).toContain('Diplomacy and national authorities');expect(harness.routeNativeElement?.textContent).toContain('Prototype: technical onboarding paths are the first use case.');
  await harness.navigateByUrl('/resources');harness.detectChanges();expect(harness.routeNativeElement?.textContent).toContain('What is the CTBT?');
  language.select('es');harness.detectChanges();expect(harness.routeNativeElement?.textContent).toContain('¿Qué es el TPCE?');
 });
 it('changes registration labels and areas without changing typed values or affiliation',()=>{
  const fixture=TestBed.createComponent(RegisterComponent);fixture.detectChanges();const component=fixture.componentInstance;component.profile.patchValue({fullName:'Ana García',country:'Chile',institution:'Misión de Chile'});component.areas.setValue(['Diplomacia y autoridades nacionales']);component.credentials.setValue({email:'ana@example.org',password:'Una contraseña larga'});
  const before={profile:component.profile.getRawValue(),credentials:component.credentials.getRawValue(),areas:component.areas.value};language.select('en');fixture.detectChanges();const el=fixture.nativeElement as HTMLElement;
  expect(el.textContent).toContain('Institution (optional)');expect(el.textContent).toContain('Diplomacy and national authorities');expect(el.textContent).toContain('Show password');expect(el.querySelector('select')).toBeNull();
  expect(component.profile.getRawValue()).toEqual(before.profile);expect(component.credentials.getRawValue()).toEqual(before.credentials);expect(component.areas.value).toEqual(before.areas);language.select('es');fixture.detectChanges();expect(el.textContent).toContain('Institución (opcional)');
 });
 it('offers an accessible selector outside the collapsed mobile navigation',()=>{
  const fixture=TestBed.createComponent(AppComponent);fixture.detectChanges();const el=fixture.nativeElement as HTMLElement;const selector=el.querySelector('lac-language-selector select') as HTMLSelectElement;
  expect(el.querySelector('nav')!.contains(selector)).toBe(false);expect(selector.getAttribute('aria-label')).toBe('Idioma / Language');selector.value='en';selector.dispatchEvent(new Event('change'));fixture.detectChanges();
  expect(el.querySelector('nav')?.textContent).toContain('The initiative');expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Main navigation');expect(document.documentElement.lang).toBe('en');
 });
 it('preserves personal names and affiliations even when they match interface words',()=>{
  TestBed.inject(AuthService).user.set({id:'person',fullName:'Home',country:'Chile',institution:'Community',position:'',avatarUrl:null,biography:'',expertise:[],technologies:[],interests:[],createdAt:'2026-12-04T00:00:00Z'});
  const fixture=TestBed.createComponent(ProfileComponent);fixture.detectChanges();http.expectOne('/api/ndcs/options').flush([]);const el=fixture.nativeElement as HTMLElement;
  expect(el.querySelector('.profile-summary h2')?.textContent).toBe('Home');expect(el.querySelector('.profile-summary dl')?.textContent).toContain('Community');
  language.select('en');fixture.detectChanges();expect(el.querySelector('.profile-summary h2')?.textContent).toBe('Home');expect(el.querySelector('.profile-summary dl')?.textContent).toContain('Community');
 });
 it('renders translated content as text and leaves input values unchanged',async()=>{
  TestBed.resetTestingModule();TestBed.configureTestingModule({providers:[{provide:TRANSLATION_PLATFORM,useValue:{Translator:{availability:async()=> 'available',create:async()=>({translate:async()=>'<img src=x onerror=alert(1)>',destroy(){}})}}}]});
  language=TestBed.inject(LanguageService);language.select('en');await language.enableAutomatic();const fixture=TestBed.createComponent(ProseFixture);fixture.detectChanges();await vi.waitFor(()=>{fixture.detectChanges();expect(fixture.nativeElement.textContent).toContain('<img src=x onerror=alert(1)>');});
  expect(fixture.nativeElement.querySelector('img')).toBeNull();expect(fixture.nativeElement.querySelector('input').value).toBe('Texto nuevo de prueba');
 });
});
