import {integrationContext} from './integration-support';
describe('Regional profiles and moderated cooperation',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,admin:{id:string;cookie:string[]},author:{id:string;cookie:string[]},other:{id:string;cookie:string[]};const code='ZZ';
 beforeAll(async()=>{ctx=await integrationContext();admin=await ctx.account('regional-admin',true);author=await ctx.account('regional-author');other=await ctx.account('regional-other');await ctx.db.regionalProfile.create({data:{code,country:'Test country '+ctx.suffix,description:'Initial unvalidated institutional profile',institutions:[],facilities:[],reportedNeeds:[],context:[],sources:[]}});},30000);
 afterAll(async()=>{if(ctx){await ctx.db.regionalContribution.deleteMany({where:{profileCode:code}});await ctx.db.regionalValidation.deleteMany({where:{profileCode:code}});await ctx.db.regionalProfileChange.deleteMany({where:{profileCode:code}});await ctx.db.regionalProfile.deleteMany({where:{code}});await ctx.close();}});
 it('protects profiles and rejects forged authority and empty corrections',async()=>{
  await ctx.call('get','/region/countries').expect(401);
  await ctx.call('post','/region/contributions',author.cookie).send({profileCode:code,kind:'NEED',theme:'TRAINING',content:'Need technical training support',status:'APPROVED'}).expect(400);
  await ctx.call('post','/region/contributions',author.cookie).send({profileCode:code,kind:'CORRECTION',theme:'GENERAL',content:'A proposed correction without changes',changes:{}}).expect(400);
  await ctx.call('post','/region/contributions',author.cookie).send({profileCode:code,kind:'CORRECTION',theme:'GENERAL',content:'Cannot erase a mandatory description',changes:{description:null}}).expect(400);
 });
 it('keeps pending submissions private and publishes only after administrator review',async()=>{
  const r=await ctx.call('post','/region/contributions',author.cookie).send({profileCode:code,kind:'NEED',theme:'MENTORING',content:'Looking for a mentor for a training exercise.'}).expect(201),id=r.body.id;
  const visible=await ctx.call('get',`/region/contributions?profileCode=${code}`,other.cookie).expect(200);expect(visible.body.items).toHaveLength(0);
  const mine=await ctx.call('get',`/region/contributions?profileCode=${code}&status=MINE`,author.cookie).expect(200);expect(mine.body.items[0].id).toBe(id);
  await ctx.call('get','/region/contributions?status=PENDING',other.cookie).expect(403);
  await ctx.call('post',`/region/contributions/${id}/review`,other.cookie).send({status:'APPROVED',feedback:'Not an authorized reviewer.'}).expect(403);
  await ctx.call('post',`/region/contributions/${id}/review`,admin.cookie).send({status:'APPROVED',feedback:'Reviewed and suitable for regional cooperation.'}).expect(201);
  const pub=await ctx.call('get',`/region/contributions?profileCode=${code}`,other.cookie).expect(200);expect(pub.body.items[0].id).toBe(id);expect(pub.body.items[0].author.email).toBeUndefined();
  await ctx.call('post',`/region/contributions/${id}/review`,admin.cookie).send({status:'REJECTED',feedback:'Cannot overwrite an earlier decision.'}).expect(409);
 });
 it('invalidates current review after corrections and rejects stale changes',async()=>{
  await ctx.call('post',`/region/countries/${code}/validations`,author.cookie).send({expectedRevision:1,note:'Self-selected affiliation is not authority.'}).expect(403);
  await ctx.call('post',`/region/countries/${code}/validations`,admin.cookie).send({expectedRevision:1,note:'Reviewed original institutional source and scope.'}).expect(201);
  const c=await ctx.call('post','/region/contributions',author.cookie).send({profileCode:code,kind:'CORRECTION',theme:'GENERAL',content:'Institution supported by a new source.',changes:{ndcInstitution:'Reported NDC institute'}}).expect(201);
  const stale=await ctx.call('post','/region/contributions',other.cookie).send({profileCode:code,kind:'CORRECTION',theme:'GENERAL',content:'A proposal against the same old revision.',changes:{description:'Proposal based on an old profile revision.'}}).expect(201);
  await ctx.call('post',`/region/contributions/${c.body.id}/review`,admin.cookie).send({status:'APPROVED',feedback:'Institution contrasted with supplied documentation.'}).expect(201);
  const p=await ctx.call('get',`/region/countries/${code}`,other.cookie).expect(200);expect(p.body.revision).toBe(2);expect(p.body.ndcInstitution).toBe('Reported NDC institute');expect(p.body.validation).toBeNull();expect(p.body.validations).toHaveLength(1);
  await ctx.call('post',`/region/contributions/${stale.body.id}/review`,admin.cookie).send({status:'APPROVED',feedback:'Cannot silently overwrite a newer revision.'}).expect(409);
  await ctx.call('post',`/region/countries/${code}/validations`,admin.cookie).send({expectedRevision:1,note:'Stale validation should fail.'}).expect(409);
 });
 it('does not let administrators approve their own contributions',async()=>{
  const r=await ctx.call('post','/region/contributions',admin.cookie).send({profileCode:code,kind:'OFFER',theme:'RESEARCH',content:'Offering supervised research collaboration.'}).expect(201);
  await ctx.call('post',`/region/contributions/${r.body.id}/review`,admin.cookie).send({status:'APPROVED',feedback:'Would publish my own proposal.'}).expect(403);
 });
});