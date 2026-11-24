import 'dotenv/config';
import {PrismaClient,Prisma} from '@prisma/client';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const db=new PrismaClient();
async function main(){const data=JSON.parse(readFileSync(join(__dirname,'data','lac-regional.json'),'utf8'));const {profiles,...metadata}=data;
 await db.$transaction(async tx=>{
  await tx.regionalDataset.upsert({where:{id:'lac-baseline-v1'},update:{},create:{id:'lac-baseline-v1',metadata:metadata as Prisma.InputJsonValue}});
  for(const p of profiles)await tx.regionalProfile.upsert({where:{code:p.code},update:{},create:{...p,description:'Ficha documental inicial. Instituciones y registros de estaciones reportados en las fuentes aportadas; responsabilidad NDC y situación actual pendientes de validación.'}});
 });console.log(`Importación idempotente: ${profiles.length} fichas documentales. No se crearon cuentas ni se modificaron fichas existentes.`);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>db.$disconnect());