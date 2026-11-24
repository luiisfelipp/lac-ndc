import {JwtService} from '@nestjs/jwt';
import {integrationContext} from './integration-support';
import {importProvisionalMembers,ProvisionalPerson} from '../src/users/provisional-import';
describe('Provisional member import and access isolation',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,active:{id:string;cookie:string[]},id:string,p:ProvisionalPerson;const imported:string[]=[];
 beforeAll(async()=>{ctx=await integrationContext();active=await ctx.account('existing-member');p={importKey:'person-v1:'+ctx.suffix,code:'QX',country:'Import country '+ctx.suffix,fullName:'Provisional test '+ctx.suffix,institution:'Declared test institution',email:`provisional-${ctx.suffix}@example.org`,declaredRoles:['Station Manager'],interests:[],sources:[{file:'synthetic.xlsx',row:2}],nameVariants:['Provisional test']};},30000);
 afterAll(async()=>{if(ctx){const users=await ctx.db.user.findMany({where:{importKey:{in:imported}},select:{id:true}});await ctx.db.user.deleteMany({where:{id:{in:users.map(u=>u.id)}}});await ctx.db.ndc.deleteMany({where:{importKey:{in:['country-members-v1:QX','country-members-v1:QY']}}});await ctx.close();}});
 it('creates a marked member, a provisional national group and no password',async()=>{
  imported.push(p.importKey);const r=await importProvisionalMembers(ctx.db,[p]);expect(r.created).toBe(1);expect(r.provisionalNdcsCreated).toBe(1);const u=await ctx.db.user.findUniqueOrThrow({where:{importKey:p.importKey},include:{ndc:true}});id=u.id;expect(u.isProvisional).toBe(true);expect(u.passwordHash).toBeNull();expect(u.role).toBe('USER');expect(u.ndc?.isProvisional).toBe(true);
 });
 it('is idempotent and does not overwrite later corrections or active accounts',async()=>{
  await ctx.db.user.update({where:{id},data:{institution:'Corrected after import'}});const again=await importProvisionalMembers(ctx.db,[p]);expect(again.created).toBe(0);expect(again.skipped).toBe(1);expect((await ctx.db.user.findUniqueOrThrow({where:{id}})).institution).toBe('Corrected after import');
  const existing=await ctx.db.user.findUniqueOrThrow({where:{id:active.id}});const skipped=await importProvisionalMembers(ctx.db,[{...p,importKey:'person-v1:active-'+ctx.suffix,email:existing.email,fullName:'Do not overwrite an active user'}]);expect(skipped.skipped).toBe(1);const after=await ctx.db.user.findUniqueOrThrow({where:{id:active.id}});expect(after.fullName).toBe(existing.fullName);expect(after.isProvisional).toBe(false);expect(after.passwordHash).toBe(existing.passwordHash);
 });
 it('blocks provisional logins and sessions even if a valid password hash is present',async()=>{
  const activeUser=await ctx.db.user.findUniqueOrThrow({where:{id:active.id}});await ctx.db.user.update({where:{id},data:{passwordHash:activeUser.passwordHash}});
  await ctx.call('post','/auth/login').send({email:p.email,password:'integration-long-password'}).expect(401);
  const session=await ctx.db.session.create({data:{userId:id,expiresAt:new Date(Date.now()+60000)}});const jwt=ctx.app.get(JwtService);const token=await jwt.signAsync({sub:id,sid:session.id});await ctx.call('get','/users/me',['lac_session='+token]).expect(401);
 });
 it('exposes the provisional label but keeps contact and import provenance private',async()=>{
  const r=await ctx.call('get','/users/'+id,active.cookie).expect(200);expect(r.body.isProvisional).toBe(true);expect(r.body.ndc.isProvisional).toBe(true);for(const key of ['email','passwordHash','importKey','importProvenance'])expect(r.body[key]).toBeUndefined();
  const me=await ctx.call('get','/users/me',active.cookie).expect(200);const {id:unused,createdAt,updatedAt,ndc,role,email,...profile}=me.body;await ctx.call('patch','/users/me',active.cookie).send({...profile,isProvisional:true}).expect(400);
 });
 it('keeps missing email as null and rolls back invalid imports',async()=>{
  const key='person-v1:no-email-'+ctx.suffix;imported.push(key);await importProvisionalMembers(ctx.db,[{...p,importKey:key,fullName:'No email '+ctx.suffix,email:null}]);expect((await ctx.db.user.findUniqueOrThrow({where:{importKey:key}})).email).toBeNull();
  await expect(importProvisionalMembers(ctx.db,[{...p,importKey:'person-v1:rollback-'+ctx.suffix,code:'QY',country:'Rollback '+ctx.suffix,fullName:'Rollback test',email:null},{...p,importKey:'invalid',fullName:''}])).rejects.toThrow();expect(await ctx.db.user.count({where:{importKey:'person-v1:rollback-'+ctx.suffix}})).toBe(0);
 });
});