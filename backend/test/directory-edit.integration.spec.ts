import {integrationContext} from './integration-support';
describe('Administrative institutional data stewardship',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,admin:{id:string;cookie:string[]},member:{id:string;cookie:string[]};const code='QZ';
 const body={expectedRevision:1,reason:'Remove a station affiliation identified as incorrect.',sourceNote:'Confirmed by the project owner; replacement host is not confirmed.',institutions:['Confirmed host'],facilities:[{code:'AS018',location:'Test locality',hostingInstitutions:[]}]};
 beforeAll(async()=>{ctx=await integrationContext();admin=await ctx.account('directory-editor',true);member=await ctx.account('directory-reader');await ctx.db.regionalProfile.create({data:{code,country:'Directory edit '+ctx.suffix,description:'A documentary test profile',institutions:['Wrong host','Confirmed host'],facilities:[{code:'AS018',location:'Test locality',hostingInstitutions:['Wrong host']}],reportedNeeds:[],context:[],sources:[{file:'original-test.xlsx',row:2}]}});await ctx.db.regionalValidation.create({data:{profileCode:code,revision:1,note:'Original reviewed version for testing.',validatorId:admin.id}});},30000);
 afterAll(async()=>{if(ctx){await ctx.db.regionalProfileChange.deleteMany({where:{profileCode:code}});await ctx.db.regionalValidation.deleteMany({where:{profileCode:code}});await ctx.db.regionalProfile.deleteMany({where:{code}});await ctx.close();}});
 it('requires ADMIN and rejects forged metadata and malformed stations',async()=>{
  await ctx.call('patch','/region/countries/'+code).send(body).expect(401);
  await ctx.call('patch','/region/countries/'+code,member.cookie).send(body).expect(403);
  await ctx.call('patch','/region/countries/'+code,admin.cookie).send({...body,actorId:member.id}).expect(400);
  await ctx.call('patch','/region/countries/'+code,admin.cookie).send({...body,facilities:[{code:'<script>',location:'Test',hostingInstitutions:[]}]}).expect(400);
  await ctx.call('patch','/region/countries/'+code,admin.cookie).send({...body,facilities:[{code:'AS018',location:'Test',hostingInstitutions:[]},{code:'as018',location:'test',hostingInstitutions:[]}]}).expect(400);
 });
 it('removes an incorrect host without inventing a replacement and preserves original sources',async()=>{
  const r=await ctx.call('patch','/region/countries/'+code,admin.cookie).send(body).expect(200);expect(r.body.revision).toBe(2);expect(r.body.facilities[0].hostingInstitutions).toEqual([]);expect(r.body.sources).toEqual([{file:'original-test.xlsx',row:2}]);
  const p=await ctx.call('get','/region/countries/'+code,member.cookie).expect(200);expect(p.body.validation).toBeNull();expect(p.body.validations).toHaveLength(1);expect(p.body.changeHistory).toHaveLength(1);
 });
 it('records before/after, actor, version and evidence without exposing email',async()=>{
  const r=await ctx.call('get','/region/countries/'+code,member.cookie).expect(200),h=r.body.changeHistory[0];expect(h.before.facilities[0].hostingInstitutions).toEqual(['Wrong host']);expect(h.after.facilities[0].hostingInstitutions).toEqual([]);expect(h.actor.id).toBe(admin.id);expect(h.actor.email).toBeUndefined();expect(h.reason).toBe(body.reason);expect(h.sourceNote).toBe(body.sourceNote);expect(h.revision).toBe(2);
 });
 it('rejects stale versions and no-op edits without creating history',async()=>{
  await ctx.call('patch','/region/countries/'+code,admin.cookie).send(body).expect(409);
  await ctx.call('patch','/region/countries/'+code,admin.cookie).send({...body,expectedRevision:2}).expect(400);
  expect(await ctx.db.regionalProfileChange.count({where:{profileCode:code}})).toBe(1);
 });
 it('serializes concurrent edits so only one new revision wins',async()=>{
  const responses=await Promise.all(['First description after revision two.','Second description after revision two.'].map(description=>ctx.call('patch','/region/countries/'+code,admin.cookie).send({...body,expectedRevision:2,description})));
  expect(responses.map(r=>r.status).sort()).toEqual([200,409]);const r=await ctx.call('get','/region/countries/'+code,member.cookie).expect(200);expect(r.body.revision).toBe(3);expect(r.body.changeHistory).toHaveLength(2);
 });
});