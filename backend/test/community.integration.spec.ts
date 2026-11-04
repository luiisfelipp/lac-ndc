import 'reflect-metadata';
import 'dotenv/config';
import {Test} from '@nestjs/testing';
import {INestApplication} from '@nestjs/common';
import request from 'supertest';
import {randomUUID} from 'node:crypto';
import {AppModule} from '../src/app.module';
import {PrismaService} from '../src/prisma/prisma.service';
import {setup} from '../src/setup';
describe('Community permissions and membership',()=>{
 let app:INestApplication,db:PrismaService,admin:string[],member:string[],userId:string,ndcId:string;
 const suffix=randomUUID(), users:string[]=[],ndcs:string[]=[];
 const profile={fullName:'Community Test',country:'Chile',position:'',institution:'',biography:'',expertise:[],technologies:[],interests:[],password:'test-community-password'};
 const mutate=(method:'post'|'patch',path:string,cookie:string[]=[])=>request(app.getHttpServer())[method]('/api'+path).set('Origin','http://localhost:4200').set('Cookie',cookie);
 beforeAll(async()=>{if(!new URL(process.env.DATABASE_URL||'').pathname.includes('lac_ndc_test'))throw new Error('Dedicated test database required');process.env.JWT_SECRET||='integration-only-secret-32-characters-minimum';process.env.FRONTEND_ORIGIN='http://localhost:4200';const mod=await Test.createTestingModule({imports:[AppModule]}).compile();app=mod.createNestApplication();setup(app);await app.init();db=app.get(PrismaService);
 const a=await mutate('post','/auth/register').send({...profile,email:`admin-${suffix}@example.org`}).expect(201);users.push(a.body.id);admin=a.headers['set-cookie'] as unknown as string[];await db.user.update({where:{id:a.body.id},data:{role:'ADMIN'}});
 const b=await mutate('post','/auth/register').send({...profile,email:`member-${suffix}@example.org`}).expect(201);userId=b.body.id;users.push(userId);member=b.headers['set-cookie'] as unknown as string[];
 },30000);
 afterAll(async()=>{if(db){await db.user.deleteMany({where:{id:{in:users}}});await db.ndc.deleteMany({where:{id:{in:ndcs}}});}await app?.close();});
 it('allows only administrators to create and edit NDCs',async()=>{
  const data={name:`Test NDC ${suffix}`,country:'Chile',institution:'Test institute',description:'Test-only NDC',website:null};
  await mutate('post','/ndcs',member).send(data).expect(403);
  const res=await mutate('post','/ndcs',admin).send(data).expect(201);ndcId=res.body.id;ndcs.push(ndcId);
  await mutate('post','/ndcs',admin).send({...data,name:data.name.toUpperCase(),country:'CHILE'}).expect(409);
  await mutate('patch','/ndcs/'+ndcId,member).send(data).expect(403);
 });
 it('permits own affiliation and exposes all NDC members without private data',async()=>{
  const {password,...own}=profile;
  await mutate('patch','/users/me',member).send({...own,ndcId}).expect(200);
  const res=await request(app.getHttpServer()).get('/api/ndcs/'+ndcId).set('Cookie',admin).expect(200);
  expect(res.body.members[0].id).toBe(userId);expect(res.body.members[0].email).toBeUndefined();expect(res.body._count.members).toBe(1);
  await mutate('patch','/users/me',member).send({...own,ndcId:randomUUID()}).expect(404);
 });
 it('prevents normal users assigning third parties and allows admin assignment',async()=>{
  await mutate('patch','/ndcs/members/'+userId,member).send({ndcId:null}).expect(403);
  await mutate('patch','/ndcs/members/'+userId,admin).send({ndcId:null}).expect(200);
  const res=await request(app.getHttpServer()).get('/api/ndcs/'+ndcId).set('Cookie',member).expect(200);expect(res.body.members).toHaveLength(0);
 });
});
