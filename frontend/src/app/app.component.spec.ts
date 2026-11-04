import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {signal} from '@angular/core';
import {describe,it,expect} from 'vitest';
import {AppComponent} from './app.component';
import {AuthService} from './services/auth.service';
describe('Responsive navigation',()=>{
 it('exposes the implemented routes and toggles accessible mobile navigation',async()=>{
  TestBed.configureTestingModule({imports:[AppComponent],providers:[provideRouter([]),{provide:AuthService,useValue:{signedIn:()=>true,user:signal({fullName:'Ana'})}}]});const f=TestBed.createComponent(AppComponent);f.detectChanges();const el=f.nativeElement as HTMLElement,button=el.querySelector('.mobile-toggle') as HTMLButtonElement;
  expect(button.getAttribute('aria-expanded')).toBe('false');button.click();f.detectChanges();expect(button.getAttribute('aria-expanded')).toBe('true');expect(el.querySelector('nav')?.classList.contains('mobile-open')).toBe(true);
  expect(Array.from(el.querySelectorAll('nav a')).map(a=>a.textContent?.trim())).toEqual(expect.arrayContaining(['Home','Discussions','Trainings','Community','Profile']));expect(el.querySelector('nav')?.textContent).not.toContain('Start Discussion');
 });
});
