import {TestBed} from '@angular/core/testing';
import {provideHttpClient,withInterceptors} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {provideRouter,Router} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {routes} from '../core/routes';
import {safeReturnUrl,sessionInterceptor} from '../core/auth';
import {AuthService,SESSION_PROBE} from '../services/auth.service';
import {LoginComponent} from './login.component';

const profile={id:'user',fullName:'Ana',email:'ana@example.org',role:'USER',country:'Chile',position:'',institution:'',biography:'',avatarUrl:null,expertise:[],technologies:[],interests:[],createdAt:'2026-11-01T00:00:00Z'};
describe('Public navigation and member access',()=>{
 let http:HttpTestingController,harness:RouterTestingHarness,router:Router;
 beforeEach(async()=>{
  TestBed.configureTestingModule({providers:[provideRouter(routes),provideHttpClient(withInterceptors([sessionInterceptor])),provideHttpClientTesting()]});
  http=TestBed.inject(HttpTestingController);router=TestBed.inject(Router);harness=await RouterTestingHarness.create();
 });
 afterEach(()=>http.verify());
 async function visitAsGuest(url='/'){
  const pending=harness.navigateByUrl(url);
  const probe=await vi.waitFor(()=>http.expectOne('/api/users/me'));
  expect(probe.request.context.get(SESSION_PROBE)).toBe(true);
  probe.flush(null,{status:401,statusText:'Unauthorized'});
  await pending;harness.detectChanges();
 }
 it('keeps a guest on the home page after the expected 401, without requesting private data',async()=>{
  await visitAsGuest();
  expect(router.url).toBe('/');
  expect(harness.routeNativeElement?.textContent).toContain('El conocimiento crece cuando lo compartimos.');
  expect(harness.routeNativeElement?.textContent).not.toContain('Últimas discusiones');
  expect(TestBed.inject(AuthService).signedIn()).toBe(false);
  http.expectNone(r=>['/api/posts','/api/trainings','/api/ndcs','/api/users'].includes(r.url));
 });
 it('restores the administrator session when opening activation requests directly',async()=>{
  const pending=harness.navigateByUrl('/admin/registrations');const probe=await vi.waitFor(()=>http.expectOne('/api/users/me'));probe.flush({...profile,role:'ADMIN'});const requests=await vi.waitFor(()=>http.expectOne('/api/admin/registrations'));requests.flush([]);await pending;harness.detectChanges();expect(router.url).toBe('/admin/registrations');expect(harness.routeNativeElement?.textContent).toContain('Solicitudes de activación');
 });
 it('allows introduction and official resources without signing in',async()=>{
  await visitAsGuest('/about');
  expect(router.url).toBe('/about');
  await harness.navigateByUrl('/resources');harness.detectChanges();
  expect(router.url).toBe('/resources');
  const links=harness.routeNativeElement!.querySelectorAll('a[target="_blank"]');
  expect(links.length).toBe(4);
  links.forEach(link=>{expect(link.getAttribute('href')).toMatch(/^https:\/\/www\.ctbto\.org\//);expect(link.getAttribute('rel')).toContain('noopener');});
 });
 it('redirects every member section to login and preserves the requested URL',async()=>{
  await visitAsGuest();
  for(const path of ['/community','/community/example','/region','/region/CL','/onboarding','/trainings','/discussions?sort=popular','/discussions/example','/profile','/members/example']){
   await harness.navigateByUrl(path);harness.detectChanges();
   expect(router.parseUrl(router.url).root.children['primary'].segments[0].path).toBe('login');
   expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe(path);
   expect(harness.routeNativeElement?.textContent).toContain('Inicia sesión para acceder a tu espacio profesional.');
  }
 });
 it('returns to the protected profile after successful login',async()=>{
  await visitAsGuest('/profile');
  const login=harness.routeDebugElement!.componentInstance as LoginComponent;
  login.form.setValue({email:profile.email,password:'test-password-long'});
  const pending=login.submit();
  http.expectOne('/api/auth/login').flush(profile);
  const options=await vi.waitFor(()=>http.expectOne('/api/ndcs/options'));options.flush([]);
  await pending;await harness.fixture.whenStable();harness.detectChanges();
  expect(router.url).toBe('/profile');
  expect(harness.routeNativeElement?.textContent).toContain('Mi perfil');
 });
 it('renders the public home even if the backend is unavailable',async()=>{
  const pending=harness.navigateByUrl('/');
  const probe=await vi.waitFor(()=>http.expectOne('/api/users/me'));probe.flush(null,{status:503,statusText:'Unavailable'});
  await pending;harness.detectChanges();expect(router.url).toBe('/');
  expect(harness.routeNativeElement?.textContent).toContain('Conocer la iniciativa');
 });
 it('restores an existing session and shows the member dashboard on a home reload',async()=>{
  const pending=harness.navigateByUrl('/');
  const probe=await vi.waitFor(()=>http.expectOne('/api/users/me'));probe.flush(profile);
  await vi.waitFor(()=>expect(http.match(r=>r.url==='/api/posts').map(r=>{r.flush({items:[],total:0});return r;}).length).toBe(2));
  http.expectOne(r=>r.url==='/api/trainings').flush({items:[],total:0});
  http.expectOne('/api/ndcs').flush([]);
  await pending;await harness.fixture.whenStable();harness.detectChanges();
  expect(router.url).toBe('/');
  expect(harness.routeNativeElement?.textContent).toContain('Hola, Ana.');
  expect(harness.routeNativeElement?.textContent).toContain('Últimas discusiones');
 });
 it('introduces the broader CTBT community and marks the technical demo as a prototype',async()=>{
  await visitAsGuest();
  const home=harness.routeNativeElement!;
  expect(home.querySelector('h1')?.textContent).toContain('LAC CTBT');
  expect(home.textContent).toContain('Conectando a la comunidad del TPCE');
  expect(home.textContent).toContain('Prototipo: las rutas de incorporación técnica son el primer caso de uso.');
  await harness.navigateByUrl('/about');harness.detectChanges();
  const about=harness.routeNativeElement!;
  for(const audience of ['Diplomacia y autoridades nacionales','Inspecciones in situ (OSI)','Ciencia y academia','Proveedores técnicos'])expect(about.textContent).toContain(audience);
  expect(about.textContent).toContain('SEGUNDA ETAPA');
  expect(about.textContent).toContain('CTBTO/OTPCE');
  expect(about.textContent).toContain('no constituyen un aval institucional');
 });
 it('only accepts internal return destinations',()=>{
  expect(safeReturnUrl('/discussions?sort=popular')).toBe('/discussions?sort=popular');
  for(const target of [null,'https://outside.example','//outside.example','/\\outside.example','/\ninvalid'])expect(safeReturnUrl(target)).toBe('/');
 });
});
