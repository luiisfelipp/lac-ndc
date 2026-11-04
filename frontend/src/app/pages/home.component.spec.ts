import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {signal} from '@angular/core';
import {describe,it,expect,beforeEach,vi} from 'vitest';
import {HomeComponent} from './home.component';
import {AuthService} from '../services/auth.service';
import {DiscussionsService} from '../services/discussions.service';
import {TrainingsService} from '../services/trainings.service';
import {CommunityService} from '../services/community.service';
describe('Real dashboard content',()=>{
 const posts={list:vi.fn()},trainings={list:vi.fn()},community={list:vi.fn()};
 beforeEach(()=>{posts.list.mockReset().mockResolvedValue({items:[],total:0});trainings.list.mockReset().mockResolvedValue({items:[],total:0});community.list.mockReset().mockResolvedValue([]);TestBed.configureTestingModule({imports:[HomeComponent],providers:[provideRouter([]),{provide:AuthService,useValue:{user:signal({id:'u',fullName:'Ana'})}},{provide:DiscussionsService,useValue:posts},{provide:TrainingsService,useValue:trainings},{provide:CommunityService,useValue:community}]});});
 it('renders honest empty states and a working contextual discussion link',async()=>{
  const f=TestBed.createComponent(HomeComponent);await f.whenStable();f.detectChanges();const el=f.nativeElement as HTMLElement;
  expect(el.textContent).toContain('Todavía no hay discusiones');expect(el.textContent).toContain('Aún no hay próximas capacitaciones');expect(el.textContent).not.toContain('Actividad reciente');
  const link=el.querySelector('.home-hero a')!;expect(link.getAttribute('href')).toContain('/discussions?new=1');
 });
 it('does not turn a failed request into an empty dataset claim',async()=>{
  posts.list.mockRejectedValue(new Error('offline'));const f=TestBed.createComponent(HomeComponent);await f.whenStable();f.detectChanges();const el=f.nativeElement as HTMLElement;
  expect(el.querySelector('[role="alert"]')).not.toBeNull();expect(el.textContent).not.toContain('Todavía no hay discusiones');expect(el.textContent).toContain('Aún no hay próximas capacitaciones');
 });
 it('uses real posts for activity and only ranks discussions with likes',async()=>{
  const post={id:'p',title:'Actual question',content:'A real response from the API',category:'GENERAL',tags:[],author:{id:'u',fullName:'Ana'},createdAt:'2026-11-01T00:00:00Z',acceptedAnswerId:null,_count:{comments:0,likes:0}};
  posts.list.mockResolvedValue({items:[post],total:1});const f=TestBed.createComponent(HomeComponent);await f.whenStable();f.detectChanges();expect(f.componentInstance.activity()[0].title).toBe(post.title);expect(f.componentInstance.popular()).toHaveLength(0);expect(f.nativeElement.textContent).toContain('Actividad reciente');
 });
});
