import {DOCUMENT} from '@angular/common';
import {inject,Injectable,InjectionToken,signal} from '@angular/core';
import {ENGLISH,SPANISH} from './catalog';
export type Language='es'|'en';
export interface LocalTranslator {translate(text:string):Promise<string>;destroy():void;}
interface Detector {detect(text:string):Promise<Array<{detectedLanguage:string;confidence:number}>>;destroy():void;}
interface NativeAI {
 Translator?:{availability(options:{sourceLanguage:string;targetLanguage:string}):Promise<string>;create(options:{sourceLanguage:string;targetLanguage:string;monitor?:(monitor:EventTarget)=>void}):Promise<LocalTranslator>};
 LanguageDetector?:{create():Promise<Detector>};
}
export const TRANSLATION_PLATFORM=new InjectionToken<NativeAI>('local-translation-platform',{providedIn:'root',factory:()=>globalThis as NativeAI});
const STORAGE_KEY='lac-language';
const normalize=(text:string)=>text.replace(/\s+/g,' ').trim();
@Injectable({providedIn:'root'})
export class LanguageService {
 private document=inject(DOCUMENT);private platform=inject(TRANSLATION_PLATFORM);
 readonly language=signal<Language>(this.savedLanguage());
 readonly state=signal<'inactive'|'downloading'|'ready'|'unavailable'|'error'>('inactive');
 readonly progress=signal<number|null>(null);readonly revision=signal(0);
 readonly supported=!!this.platform.Translator;
 private session?:LocalTranslator;private detector?:Detector;private generation=0;
 private cache=new Map<string,string>();private pending=new Set<string>();private queue:Promise<void>=Promise.resolve();
 constructor(){this.document.documentElement.lang=this.language();if(!this.supported)this.state.set('unavailable');}
 private savedLanguage():Language {try{return this.document.defaultView?.localStorage.getItem(STORAGE_KEY)==='en'?'en':'es';}catch{return 'es';}}
 select(language:Language){
  if(language!=='es'&&language!=='en')return;
  if(language!==this.language()){this.dispose();this.language.set(language);this.document.documentElement.lang=language;this.state.set(this.supported?'inactive':'unavailable');}
  try{this.document.defaultView?.localStorage.setItem(STORAGE_KEY,language);}catch{/* Preference is optional in private browsing. */}
 }
 // Called from a user gesture: browsers may need to download a local language pack.
 async enableAutomatic():Promise<void>{
  if(!this.platform.Translator){this.state.set('unavailable');return;}
  if(this.state()==='downloading'||this.state()==='ready')return;
  this.dispose();const generation=this.generation;const target=this.language();
  this.state.set('downloading');this.progress.set(null);
  const options={sourceLanguage:target==='en'?'es':'en',targetLanguage:target};
  try{
   const availability=await this.platform.Translator.availability(options);
   if(generation!==this.generation)return;
   if(availability==='unavailable'){this.state.set('unavailable');return;}
   const session=await this.platform.Translator.create({...options,monitor:monitor=>monitor.addEventListener('downloadprogress',event=>{
    if(generation===this.generation){const loaded=(event as Event&{loaded?:number}).loaded;if(typeof loaded==='number')this.progress.set(Math.round(Math.max(0,Math.min(1,loaded))*100));}
   })});
   if(generation!==this.generation){session.destroy();return;}
   this.session=session;
   if(this.platform.LanguageDetector){try{const detector=await this.platform.LanguageDetector.create();if(generation!==this.generation){detector.destroy();return;}this.detector=detector;}catch{/* Opposite language is the fallback for this bilingual community. */}}
   if(generation!==this.generation)return;
   this.state.set('ready');this.revision.update(value=>value+1);
  }catch{if(generation===this.generation)this.state.set('error');}
 }
 text(value:unknown,automatic=false):unknown {
  this.revision();const target=this.language();if(typeof value!=='string')return value;
  const key=normalize(value);if(!key)return value;
  if(automatic&&this.state()!=='ready')return value;
  let translated:string|undefined;
  if(target==='en')translated=Object.hasOwn(ENGLISH,key)?ENGLISH[key]:undefined;else translated=Object.hasOwn(SPANISH,key)?SPANISH[key]:(Object.hasOwn(ENGLISH,key)?key:undefined);
  if(translated!==undefined)return this.spacing(value,translated);
  if(!automatic||!this.session||this.state()!=='ready'||key.length>12000||/^https?:\/\/|^[^\s@]+@[^\s@]+$/.test(key))return value;
  const cacheKey=target+'\0'+key;const cached=this.cache.get(cacheKey);if(cached!==undefined)return this.spacing(value,cached);
  if(!this.pending.has(cacheKey)&&this.pending.size<100)this.schedule(key,cacheKey,target);
  return value;
 }
 private spacing(original:string,result:string){return (original.match(/^\s*/)?.[0]||'')+result+(original.match(/\s*$/)?.[0]||'');}
 private schedule(text:string,key:string,target:Language){
  const generation=this.generation;const session=this.session!;const detector=this.detector;this.pending.add(key);
  this.queue=this.queue.then(async()=>{
   if(generation!==this.generation)return;
   let result=text;
   try{
    const detected=detector?await detector.detect(text):null;
    const source=detected?.[0];
    if(!source||((source.detectedLanguage==='en'||source.detectedLanguage==='es')&&source.detectedLanguage!==target&&source.confidence>=.5))result=await session.translate(text);
    if(typeof result!=='string'||!result.trim())result=text;
   }catch{/* Keep original text if local translation fails. */}
   if(generation!==this.generation)return;
   if(this.cache.size>=300)this.cache.delete(this.cache.keys().next().value!);
   this.cache.set(key,result);this.pending.delete(key);this.revision.update(value=>value+1);
  }).catch(()=>{if(generation===this.generation)this.pending.delete(key);});
 }
 clearContentCache(){this.dispose();this.state.set(this.supported?'inactive':'unavailable');this.revision.update(value=>value+1);}
 private dispose(){this.generation++;this.session?.destroy();this.detector?.destroy();this.session=undefined;this.detector=undefined;this.cache.clear();this.pending.clear();this.queue=Promise.resolve();}
}
