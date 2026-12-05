import {TestBed} from '@angular/core/testing';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {LanguageService,TRANSLATION_PLATFORM,LocalTranslator} from './language.service';

describe('Language preference and local automatic translation',()=>{
 beforeEach(()=>{localStorage.removeItem('lac-language');document.documentElement.lang='es';});
 afterEach(()=>{TestBed.resetTestingModule();localStorage.removeItem('lac-language');document.documentElement.lang='es';vi.restoreAllMocks();});
 function setup(platform:unknown={}){TestBed.configureTestingModule({providers:[{provide:TRANSLATION_PLATFORM,useValue:platform}]});return TestBed.inject(LanguageService);}
 it('persists the choice, updates the document language and works without translation support',()=>{
  const service=setup();expect(service.language()).toBe('es');service.select('en');
  expect(service.text('La iniciativa')).toBe('The initiative');expect(document.documentElement.lang).toBe('en');expect(localStorage.getItem('lac-language')).toBe('en');
  expect(service.state()).toBe('unavailable');expect(service.text('La iniciativa',true)).toBe('La iniciativa');expect(service.text('Contenido nuevo',true)).toBe('Contenido nuevo');
  TestBed.resetTestingModule();expect(setup().language()).toBe('en');
 });
 it('keeps both languages available when browser storage is blocked',()=>{
  vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('blocked');});vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('blocked');});
  const service=setup();service.select('en');expect(service.text('Nombre completo *')).toBe('Full name *');service.select('es');expect(service.text('Home')).toBe('Inicio');
 });
 it('never interprets object prototype properties as translations',()=>{
  const service=setup();for(const lang of ['es','en'] as const){service.select(lang);expect(service.text('constructor')).toBe('constructor');expect(service.text('toString')).toBe('toString');}
 });
 it('translates new prose once on the device while leaving identifiers untouched and restores the source',async()=>{
  const session={translate:vi.fn(async()=>'<strong>Local translated content</strong>'),destroy:vi.fn()};
  const create=vi.fn(async()=>session);const service=setup({Translator:{availability:async()=> 'available',create}});service.select('en');
  expect(create).not.toHaveBeenCalled();await service.enableAutomatic();
  const original='Texto de una nueva publicación.';expect(service.text(original,true)).toBe(original);service.text(original,true);
  await vi.waitFor(()=>expect(service.text(original,true)).toBe('<strong>Local translated content</strong>'));
  expect(session.translate).toHaveBeenCalledTimes(1);service.text('Ana González');service.text('person@example.org',true);service.text('https://example.org',true);
  expect(session.translate).toHaveBeenCalledTimes(1);service.select('es');expect(service.text(original,true)).toBe(original);expect(session.destroy).toHaveBeenCalledOnce();
 });
 it('ignores late language-pack creation after changing the target language',async()=>{
  let resolve!:(session:LocalTranslator)=>void;const session={translate:vi.fn(),destroy:vi.fn()};
  const create=vi.fn(()=>new Promise<LocalTranslator>(r=>resolve=r));const service=setup({Translator:{availability:async()=> 'downloadable',create}});service.select('en');const pending=service.enableAutomatic();
  await vi.waitFor(()=>expect(create).toHaveBeenCalledOnce());service.select('es');resolve(session);await pending;
  expect(session.destroy).toHaveBeenCalledOnce();expect(service.language()).toBe('es');expect(service.state()).toBe('inactive');
 });
 it('keeps original content and a working interface when a language pack fails',async()=>{
  const service=setup({Translator:{availability:async()=> 'available',create:async()=>{throw new Error('download failed');}}});service.select('en');await service.enableAutomatic();
  expect(service.state()).toBe('error');expect(service.text('Publicación nueva',true)).toBe('Publicación nueva');expect(service.text('Crear una cuenta')).toBe('Create an account');
 });
 it('does not translate prose already in the selected language and discards private caches on logout',async()=>{
  const session={translate:vi.fn(async()=> 'translated'),destroy:vi.fn()};const detector={detect:vi.fn(async()=>[{detectedLanguage:'en',confidence:.99}]),destroy:vi.fn()};
  const service=setup({Translator:{availability:async()=> 'available',create:async()=>session},LanguageDetector:{create:async()=>detector}});service.select('en');await service.enableAutomatic();service.text('Already English prose',true);
  await vi.waitFor(()=>expect(detector.detect).toHaveBeenCalledOnce());expect(service.text('Already English prose',true)).toBe('Already English prose');expect(session.translate).not.toHaveBeenCalled();
  service.clearContentCache();expect(service.text('La iniciativa',true)).toBe('La iniciativa');expect(session.destroy).toHaveBeenCalledOnce();expect(detector.destroy).toHaveBeenCalledOnce();expect(service.state()).toBe('inactive');
 });
});
