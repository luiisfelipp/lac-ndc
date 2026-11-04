import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { hash, argon2id } from 'argon2';
const prisma = new PrismaClient();
async function main() {
  let demoNdcId: string | undefined;
  if(process.env.SEED_DEMO_NDCS==='true') {
    const demo=await prisma.ndc.upsert({where:{name_country:{name:'NDC de demostración',country:'Demostración'}},update:{},create:{name:'NDC de demostración',country:'Demostración',institution:'Institución de prueba — no representa un NDC real',description:'Centro ficticio identificado explícitamente para probar la comunidad y sus permisos.'}});
    demoNdcId=demo.id;
  }
  const accounts = [
    { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, role: Role.ADMIN, fullName: 'Administrador de demostración' },
    { email: process.env.SEED_MEMBER_EMAIL, password: process.env.SEED_MEMBER_PASSWORD, role: Role.USER, fullName: 'Miembro de demostración' }
  ];
  for (const account of accounts) {
    if (!account.email && !account.password) continue;
    if (!account.email || !account.password || account.password.length < 12) throw new Error('Seed: cada cuenta requiere correo y contraseña de al menos 12 caracteres.');
    const email = account.email.trim().toLowerCase();
    // Idempotent: never reset passwords or promote existing accounts.
    await prisma.user.upsert({ where: { email }, update: {}, create: { email, passwordHash: await hash(account.password, { type: argon2id }), fullName: account.fullName, country: 'Demostración', role: account.role, ndcId:demoNdcId } });
  }
  console.log('Seed finalizado. Solo se procesaron cuentas de demostración configuradas explícitamente.');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
