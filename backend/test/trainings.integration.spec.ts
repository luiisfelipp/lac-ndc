import {integrationContext} from './integration-support';
describe('Training ownership, dates and filters',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,owner:{id:string;cookie:string[]},other:{id:string;cookie:string[]},admin:{id:string;cookie:string[]},id:string,pastId:string;
 const future={title:'Regional analysis workshop',description:'Practical technical workshop.',startsAt:'2099-08-10T15:00:00.000Z',timeSpecified:true,mode:'ONLINE',institution:'Test institute',registrationUrl:'https://example.org/training'};
 beforeAll(async()=>{ctx=await integrationContext();owner=await ctx.account('training-owner');other=await ctx.account('training-other');admin=await ctx.account('training-admin',true);},30000);
 afterAll(async()=>{await ctx?.close();});
 it('creates future and past trainings using session ownership',async()=>{
  await ctx.call('post','/trainings',owner.cookie).send({...future,creatorId:other.id}).expect(400);
  const r=await ctx.call('post','/trainings',owner.cookie).send(future).expect(201);id=r.body.id;expect(r.body.creatorId).toBe(owner.id);
  const past=await ctx.call('post','/trainings',owner.cookie).send({...future,title:'Previous workshop',startsAt:'2000-01-01T00:00:00Z',timeSpecified:false,mode:'ONSITE'}).expect(201);pastId=past.body.id;
 });
 it('filters date ranges, search and modality on real records',async()=>{
  const upcoming=await ctx.call('get','/trainings?period=upcoming&mode=ONLINE&q=Regional',other.cookie).expect(200);expect(upcoming.body.items.some((t:any)=>t.id===id)).toBe(true);expect(upcoming.body.items.some((t:any)=>t.id===pastId)).toBe(false);
  const past=await ctx.call('get','/trainings?period=past&mode=ONSITE',other.cookie).expect(200);expect(past.body.items.some((t:any)=>t.id===pastId)).toBe(true);
 });
 it('rejects invalid dates, unsafe URLs and local times without timezone',async()=>{
  await ctx.call('post','/trainings',owner.cookie).send({...future,startsAt:'2099-02-30T10:00:00Z'}).expect(400);
  await ctx.call('post','/trainings',owner.cookie).send({...future,registrationUrl:'javascript:alert(1)'}).expect(400);
  await ctx.call('post','/trainings',owner.cookie).send({...future,startsAt:'2099-08-10T10:00:00'}).expect(400);
 });
 it('allows edits only by creator or administrator and preserves creator',async()=>{
  await ctx.call('patch','/trainings/'+id,other.cookie).send(future).expect(403);
  await ctx.call('delete','/trainings/'+id,other.cookie).send({}).expect(403);
  const edited=await ctx.call('patch','/trainings/'+id,owner.cookie).send({...future,title:'Updated workshop'}).expect(200);expect(edited.body.creatorId).toBe(owner.id);
  await ctx.call('patch','/trainings/'+id,admin.cookie).send(future).expect(200);
  await ctx.call('delete','/trainings/'+id,admin.cookie).send({}).expect(204);
  await ctx.call('get','/trainings/'+id,owner.cookie).expect(404);
  await ctx.call('delete','/trainings/'+pastId,owner.cookie).send({}).expect(204);
 });
});
