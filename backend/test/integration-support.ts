import 'reflect-metadata';
import 'dotenv/config';
import {Test} from '@nestjs/testing';
import {INestApplication} from '@nestjs/common';
import request from 'supertest';
import {randomUUID} from 'node:crypto';
import {AppModule} from '../src/app.module';
import {PrismaService} from '../src/prisma/prisma.service';
import {setup} from '../src/setup';
export async function integrationContext(){
 if(!new URL(process.env.DATABASE_URL||'').pathname.includes('lac_ndc_test'))throw new Error('A dedicated lac_ndc_test database is required.');
 process.env.JWT_SECRET||='integration-only-secret-32-characters-minimum';process.env.FRONTEND_ORIGIN='http://localhost:4200';
 const mod=await Test.createTestingModule({imports:[AppModule]}).compile(),app:INestApplication=mod.createNestApplication();setup(app);await app.init();
 const db=app.get(PrismaService),users:string[]=[],suffix=randomUUID();
 const call=(method:'post'|'put'|'patch'|'delete'|'get',path:string,cookie:string[]=[])=>request(app.getHttpServer())[method]('/api'+path).set('Origin','http://localhost:4200').set('Cookie',cookie).set('Content-Type','application/json');
 const account=async(label:string,admin=false)=>{const res=await call('post','/auth/register').send({email:`${label}-${suffix}@example.org`,password:'integration-long-password',fullName:label+' test',country:'Chile',position:'',institution:'',biography:'',expertise:[],technologies:[],interests:[]}).expect(201);users.push(res.body.id);if(admin)await db.user.update({where:{id:res.body.id},data:{role:'ADMIN'}});return {id:res.body.id,cookie:res.headers['set-cookie'] as unknown as string[]};};
 return {app,db,call,account,suffix,close:async()=>{await db.user.deleteMany({where:{id:{in:users}}});await app.close();}};
}
