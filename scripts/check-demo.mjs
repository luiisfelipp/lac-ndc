import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parse} from 'dotenv';
const env=parse(readFileSync(resolve(import.meta.dirname,'../backend/.env')));
if(!new URL(env.DATABASE_URL).pathname.includes('lac_ndc_demo')||env.NODE_ENV!=='development')throw new Error('Este comando se limita a la demo local.');
const origin='http://localhost:4200';
async function api(path,method='GET',body,cookie){const response=await fetch(origin+'/api'+path,{method,headers:{Origin:origin,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});return response;}
for(const role of ['ADMIN','MEMBER']){
 const response=await api('/auth/login','POST',{email:env[`SEED_${role}_EMAIL`],password:env[`SEED_${role}_PASSWORD`]});
 if(response.status!==200)throw new Error(`Falló login de ${role}: ${response.status}`);
 const user=await response.json();if(user.role!==(role==='ADMIN'?'ADMIN':'USER'))throw new Error('Rol inesperado en demo.');
 const cookie=response.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 for(const path of ['/users/me','/ndcs','/posts','/trainings','/users','/region/countries','/region/baseline','/region/contributions']){const r=await api(path,'GET',undefined,cookie);if(r.status!==200)throw new Error(`${path}: ${r.status}`);}
 const summary=await api('/users/admin/summary','GET',undefined,cookie);if(summary.status!==(role==='ADMIN'?200:403))throw new Error('Permisos ADMIN incorrectos.');
 if((await api('/auth/logout','POST',{},cookie)).status!==204)throw new Error('Falló logout.');
 if((await api('/users/me','GET',undefined,cookie)).status!==401)throw new Error('La sesión no fue revocada.');
 console.log(`Demo ${role}: login, perfil, comunidad, búsquedas, discusiones, trainings, permisos y logout correctos.`);
}
for(const path of ['/','/community','/discussions','/trainings','/profile','/region','/region/CL']){const r=await fetch(origin+path);if(r.status!==200)throw new Error(`Frontend ${path}: ${r.status}`);}
console.log('Rutas SPA y proxy de Angular correctos.');
