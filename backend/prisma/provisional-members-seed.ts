import 'dotenv/config';
import {PrismaClient} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {importProvisionalMembers,ProvisionalPerson} from '../src/users/provisional-import';
const db=new PrismaClient();
async function main(){const root=resolve(__dirname,'../..');const file=process.env.MEMBER_IMPORT_FILE?resolve(process.env.MEMBER_IMPORT_FILE):join(root,'.local/provisional-members.json');if(!file.startsWith(join(root,'.local')+require('node:path').sep))throw new Error('El archivo de personas debe permanecer en .local, excluido de Git.');const data=JSON.parse(readFileSync(file,'utf8'));if(data.schemaVersion!==1||!Array.isArray(data.people))throw new Error('Formato de importación no reconocido.');console.log(await importProvisionalMembers(db,data.people as ProvisionalPerson[]));}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>db.$disconnect());