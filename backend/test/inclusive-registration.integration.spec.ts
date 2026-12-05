import {integrationContext} from './integration-support';

describe('Registration across the CTBT community',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>;const created:string[]=[];
 beforeAll(async()=>{ctx=await integrationContext();},30000);
 afterAll(async()=>{if(ctx){await ctx.db.user.deleteMany({where:{id:{in:created}}});await ctx.close();}});
 const profile={password:'integration-long-password',country:'Chile',position:'',institution:'',avatarUrl:null,biography:'',expertise:[],technologies:[]};
 it('accepts a diplomatic participant with no NDC field and no institution',async()=>{
  const res=await ctx.call('post','/auth/register').send({...profile,email:`diplomacy-${ctx.suffix}@example.org`,fullName:'Diplomatic participant',interests:['Diplomacia y autoridades nacionales','Cooperación y apoyo al TPCE']}).expect(201);created.push(res.body.id);
  expect(res.body.ndcId).toBeNull();expect(res.body.institution).toBe('');expect(res.body.role).toBe('USER');
  const saved=await ctx.db.user.findUniqueOrThrow({where:{id:res.body.id}});expect(saved.interests).toEqual(['Diplomacia y autoridades nacionales','Cooperación y apoyo al TPCE']);
 });
 it('accepts a technical supplier with explicit null NDC and ordinary member permissions',async()=>{
  const res=await ctx.call('post','/auth/register').send({...profile,email:`provider-${ctx.suffix}@example.org`,fullName:'Technical provider',institution:'Example technical services',ndcId:null,interests:['Provisión y soporte técnico']}).expect(201);created.push(res.body.id);
  expect(res.body.ndcId).toBeNull();expect(res.body.role).toBe('USER');expect(res.body.interests).toContain('Provisión y soporte técnico');
  await ctx.call('get','/users/admin/summary',res.headers['set-cookie'] as unknown as string[]).expect(403);
 });
});
