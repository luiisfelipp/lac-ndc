import {signal} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideRouter,ActivatedRoute,convertToParamMap} from '@angular/router';
import {of} from 'rxjs';
import {beforeEach,afterEach,describe,it,expect,vi} from 'vitest';
import {LanguageService,TRANSLATION_PLATFORM} from './language.service';
import {AuthService} from '../services/auth.service';
import {DiscussionsService,Discussion} from '../services/discussions.service';
import {DiscussionComponent} from '../pages/discussion.component';
import {PostCardComponent} from '../shared/post-card.component';
const author={id:'author',fullName:'Home',avatarUrl:null};
const post:Discussion={id:'thread',title:'Pregunta nueva de un miembro',content:'Texto original de una publicación nueva.',category:'GENERAL',tags:[],authorId:'author',author,createdAt:'2026-12-04T00:00:00Z',updatedAt:'2026-12-04T00:00:00Z',acceptedAnswerId:null,likedByMe:false,_count:{comments:1,likes:0}};
describe('Automatic translation of community discussions',()=>{
 let language:LanguageService;
 beforeEach(async()=>{
  localStorage.removeItem('lac-language');const params=convertToParamMap({id:'thread'});
  TestBed.configureTestingModule({providers:[provideRouter([]),{provide:ActivatedRoute,useValue:{paramMap:of(params),snapshot:{paramMap:params}}},{provide:AuthService,useValue:{user:signal({id:'viewer',role:'USER'})}},{provide:DiscussionsService,useValue:{detail:async()=>post,comments:async()=>[{id:'reply',content:'Respuesta original de otra persona.',authorId:'author',author,createdAt:post.createdAt,parentId:null}]}},{provide:TRANSLATION_PLATFORM,useValue:{Translator:{availability:async()=> 'available',create:async()=>({translate:async(text:string)=>'English: '+text,destroy(){}})}}}]});
  language=TestBed.inject(LanguageService);language.select('en');await language.enableAutomatic();
 });
 afterEach(()=>{TestBed.resetTestingModule();localStorage.removeItem('lac-language');document.documentElement.lang='es';});
 it('translates card titles and content, then restores both originals',async()=>{
  const fixture=TestBed.createComponent(PostCardComponent);fixture.componentRef.setInput('post',post);fixture.detectChanges();
  await vi.waitFor(()=>{fixture.detectChanges();expect(fixture.nativeElement.querySelector('h2').textContent).toContain('English: '+post.title);expect(fixture.nativeElement.querySelector('.post-excerpt').textContent).toContain('English: '+post.content);});
  language.clearContentCache();fixture.detectChanges();expect(fixture.nativeElement.querySelector('h2').textContent).toBe(post.title);expect(fixture.nativeElement.querySelector('.post-excerpt').textContent).toBe(post.content);
 });
 it('translates the discussion and replies without touching author names or the reply draft',async()=>{
  const fixture=TestBed.createComponent(DiscussionComponent);fixture.componentInstance.content='Borrador privado sin enviar';fixture.detectChanges();
  await vi.waitFor(()=>{fixture.detectChanges();expect(fixture.nativeElement.querySelector('.discussion-title')?.textContent).toBe('English: '+post.title);expect(fixture.nativeElement.querySelector('.comment .post-body')?.textContent).toBe('English: Respuesta original de otra persona.');});
  expect(fixture.componentInstance.content).toBe('Borrador privado sin enviar');expect(fixture.nativeElement.querySelector('.comment .meta a').textContent).toBe('Home');
  language.clearContentCache();fixture.detectChanges();expect(fixture.nativeElement.querySelector('.comment .post-body').textContent).toBe('Respuesta original de otra persona.');expect(fixture.componentInstance.content).toBe('Borrador privado sin enviar');
 });
});
