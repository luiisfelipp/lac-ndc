import {integrationContext} from './integration-support';
describe('Authenticated professional search',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,a:{id:string;cookie:string[]},b:{id:string;cookie:string[]};
 beforeAll(async()=>{ctx=await integrationContext();a=await ctx.account('directory-a');b=await ctx.account('directory-b');await ctx.db.user.update({where:{id:b.id},data:{fullName:'Expert '+ctx.suffix,expertise:['Seismology'],country:'Peru'}});},30000);
 afterAll(async()=>{await ctx?.close();});
 it('protects member listings and returns only public fields',async()=>{
  await ctx.call('get','/users').expect(401);
  const r=await ctx.call('get','/users?q='+encodeURIComponent(ctx.suffix),a.cookie).expect(200);
  expect(r.body.items).toHaveLength(1);const p=r.body.items[0];expect(p.id).toBe(b.id);for(const key of ['email','role','passwordHash','sessions'])expect(p[key]).toBeUndefined();
 });
 it('combines expertise and country filtering with validated pagination',async()=>{
  const r=await ctx.call('get','/users?expertise=Seismology&country=peru&limit=1',a.cookie).expect(200);expect(r.body.items.some((p:any)=>p.id===b.id)).toBe(true);expect(r.body.limit).toBe(1);
  const empty=await ctx.call('get','/users?expertise=Seismology&country=Chile',a.cookie).expect(200);expect(empty.body.items.some((p:any)=>p.id===b.id)).toBe(false);
  await ctx.call('get','/users?page=-1',a.cookie).expect(400);
 });
});
