import {integrationContext} from './integration-support';
import * as argon2 from 'argon2';
describe('Imported profile activation requests',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,admin:Awaited<ReturnType<Awaited<ReturnType<typeof integrationContext>>['account']>>,member:typeof admin;
 const users:string[]=[];const password='long-request-password';
 beforeAll(async()=>{ctx=await integrationContext();admin=await ctx.account('approval-admin',true);member=await ctx.account('approval-member');},30000);
 afterAll(async()=>{if(ctx){await ctx.db.user.deleteMany({where:{id:{in:users}}});await ctx.close();}});
 async function imported(label:string){const user=await ctx.db.user.create({data:{email:label+'-'+ctx.suffix+'@example.org',fullName:'Imported name',country:'Chile',institution:'Imported institution',isProvisional:true,importKey:label+'-'+ctx.suffix,importProvenance:{source:'test'}}});users.push(user.id);return user;}
 function signup(email:string,pw=password){return ctx.call('post','/auth/register').send({email,password:pw,fullName:'Claimant name',country:'Chile',institution:'Claimant institution',position:'',biography:'',expertise:[],technologies:[],interests:[]});}
 it('accepts a pending request without a session, profile edits or exposed secrets',async()=>{
  const user=await imported('pending');const result=await signup(user.email!).expect(202);expect(result.body.pendingApproval).toBe(true);expect(result.headers['set-cookie']).toBeUndefined();expect(result.body.passwordHash).toBeUndefined();
  const saved=await ctx.db.user.findUniqueOrThrow({where:{id:user.id}});expect(saved.passwordHash).toBeNull();expect(saved.isProvisional).toBe(true);expect(saved.fullName).toBe('Imported name');
  await ctx.call('post','/auth/login').send({email:user.email,password}).expect(403);await ctx.call('post','/auth/login').send({email:user.email,password:'wrong'}).expect(401);
  const request=await ctx.db.registrationRequest.findUniqueOrThrow({where:{userId:user.id}});expect(await argon2.verify(request.passwordHash!,password)).toBe(true);
  await signup(user.email!,'different-long-password').expect(409);expect((await ctx.db.registrationRequest.findUniqueOrThrow({where:{id:request.id}})).passwordHash).toBe(request.passwordHash);
 });
 it('requires admin review, preserves the imported identity and allows login only after approval',async()=>{
  const user=await imported('approve');await signup(user.email!).expect(202);const request=await ctx.db.registrationRequest.findUniqueOrThrow({where:{userId:user.id}});
  await ctx.call('get','/admin/registrations').expect(401);await ctx.call('get','/admin/registrations',member.cookie).expect(403);
  await ctx.call('post','/admin/registrations/'+request.id+'/approve',member.cookie).send({}).expect(403);
  const list=await ctx.call('get','/admin/registrations',admin.cookie).expect(200);const row=list.body.find((x:any)=>x.id===request.id);expect(row.fullName).toBe('Claimant name');expect(row.user.fullName).toBe('Imported name');expect(JSON.stringify(list.body)).not.toContain('passwordHash');
  await ctx.call('post','/admin/registrations/'+request.id+'/approve',admin.cookie).send({}).expect(201);
  const saved=await ctx.db.user.findUniqueOrThrow({where:{id:user.id}});expect(saved.isProvisional).toBe(false);expect(saved.role).toBe('USER');expect(saved.importKey).toBe(user.importKey);expect(saved.fullName).toBe(user.fullName);expect(saved.importProvenance).toEqual(user.importProvenance);
  const login=await ctx.call('post','/auth/login').send({email:user.email,password}).expect(200);expect(login.body.id).toBe(user.id);await ctx.call('get','/users/me',login.headers['set-cookie'] as unknown as string[]).expect(200);
  const reviewed=await ctx.db.registrationRequest.findUniqueOrThrow({where:{id:request.id}});expect(reviewed.passwordHash).toBeNull();expect(reviewed.reviewerId).toBe(admin.id);expect(reviewed.reviewedAt).not.toBeNull();
  await ctx.call('post','/admin/registrations/'+request.id+'/approve',admin.cookie).send({}).expect(409);const duplicate=await signup(user.email!).expect(409);expect(duplicate.body.message).toContain('ya tiene una cuenta');
 });
 it('rejects without enabling access and accepts a fresh request afterwards',async()=>{
  const user=await imported('reject');await signup(user.email!).expect(202);const request=await ctx.db.registrationRequest.findUniqueOrThrow({where:{userId:user.id}});
  await ctx.call('post','/admin/registrations/'+request.id+'/reject',admin.cookie).send({}).expect(201);expect((await ctx.db.registrationRequest.findUniqueOrThrow({where:{id:request.id}})).passwordHash).toBeNull();
  await ctx.call('post','/auth/login').send({email:user.email,password}).expect(401);await signup(user.email!,'fresh-request-password').expect(202);const pending=await ctx.db.registrationRequest.findUniqueOrThrow({where:{userId:user.id}});expect(pending.status).toBe('PENDING');expect(await argon2.verify(pending.passwordHash!,'fresh-request-password')).toBe(true);
 });
 it('does not allow concurrent submissions to replace the winning password',async()=>{
  const user=await imported('race');const passwords=['first-long-password','second-long-password'];const results=await Promise.all(passwords.map(p=>signup(user.email!,p)));expect(results.map(x=>x.status).sort()).toEqual([202,409]);
  const pending=await ctx.db.registrationRequest.findUniqueOrThrow({where:{userId:user.id}});expect(await argon2.verify(pending.passwordHash!,passwords[results.findIndex(x=>x.status===202)])).toBe(true);
 });
});
