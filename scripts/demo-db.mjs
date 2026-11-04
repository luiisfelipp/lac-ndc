import {existsSync,mkdirSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'), local=join(root,'.local'), data=join(local,'postgres-demo');
const bin=process.env.PG_BIN || 'C:/Program Files/PostgreSQL/18/bin';
const exe=n=>join(bin,n+(process.platform==='win32'?'.exe':''));
function run(name,args,options={}){const r=spawnSync(exe(name),args,{stdio:'inherit',...options});if(r.error)throw r.error;if(r.status!==0)throw new Error(`${name} terminó con código ${r.status}`);}
mkdirSync(local,{recursive:true});
if(process.argv.includes('--stop')){run('pg_ctl',['-D',data,'stop','-m','fast']);process.exit(0);}
if(!existsSync(exe('initdb')))throw new Error('Configura PG_BIN con la carpeta bin de PostgreSQL instalado.');
const envPath=join(root,'backend','.env'), statePath=join(local,'demo-db.json');
if(!existsSync(statePath)){
 if(existsSync(envPath))throw new Error('backend/.env ya existe; se conserva sin cambios. Configura y ejecuta el seed sobre tu propia base o aparta ese archivo para preparar la demo aislada.');
 const state={password:randomBytes(24).toString('hex'),adminPassword:randomBytes(12).toString('base64url'),memberPassword:randomBytes(12).toString('base64url')};
 writeFileSync(statePath,JSON.stringify(state),{mode:0o600});
}
const state=JSON.parse(readFileSync(statePath,'utf8'));
if(!existsSync(join(data,'PG_VERSION'))){
 const pwfile=join(local,'initdb-password');writeFileSync(pwfile,state.password,{mode:0o600});
 try{run('initdb',['-D',data,'-U','lac_demo','-A','scram-sha-256','--pwfile='+pwfile,'--encoding=UTF8','--locale=C']);}finally{unlinkSync(pwfile);}
}
const pgEnv={...process.env,PGPASSWORD:state.password};
const status=spawnSync(exe('pg_ctl'),['-D',data,'status'],{stdio:'ignore'});
if(status.status!==0)run('pg_ctl',['-D',data,'-l',join(local,'postgres-demo.log'),'-o','-p 55433 -h 127.0.0.1','start']);
const databases=spawnSync(exe('psql'),['-h','127.0.0.1','-p','55433','-U','lac_demo','-d','postgres','-At','-c',"SELECT datname FROM pg_database WHERE datname = 'lac_ndc_demo'"],{env:pgEnv,encoding:'utf8'});
if(databases.status!==0)throw new Error('No fue posible consultar el servidor demo.');
if(!databases.stdout.trim())run('createdb',['-h','127.0.0.1','-p','55433','-U','lac_demo','lac_ndc_demo'],{env:pgEnv});
if(!existsSync(envPath))writeFileSync(envPath,`DATABASE_URL=postgresql://lac_demo:${state.password}@127.0.0.1:55433/lac_ndc_demo?schema=public\nJWT_SECRET=${randomBytes(48).toString('hex')}\nFRONTEND_ORIGIN=http://localhost:4200\nPORT=3000\nNODE_ENV=development\nSEED_ADMIN_EMAIL=admin@lac.example\nSEED_ADMIN_PASSWORD=${state.adminPassword}\nSEED_MEMBER_EMAIL=member@lac.example\nSEED_MEMBER_PASSWORD=${state.memberPassword}\nSEED_DEMO_NDCS=true\n`,{mode:0o600});
console.log('PostgreSQL demo listo en 127.0.0.1:55433. Credenciales de acceso en backend/.env (SEED_*). Ejecuta db:migrate y db:seed.');
