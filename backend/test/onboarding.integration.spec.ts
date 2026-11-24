import {integrationContext} from './integration-support';
describe('Role-based onboarding HTTP',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,admin:{id:string;cookie:string[]},learner:{id:string;cookie:string[]},other:{id:string;cookie:string[]},path:any,enrollmentId:string,evidenceId:string;
 beforeAll(async()=>{ctx=await integrationContext();admin=await ctx.account('learning-admin',true);learner=await ctx.account('learning-user');other=await ctx.account('learning-other');},30000);
 afterAll(async()=>{if(ctx&&path){await ctx.db.learningEvidence.deleteMany({where:{enrollment:{pathId:path.id}}});await ctx.db.learningEnrollment.deleteMany({where:{pathId:path.id}});await ctx.db.learningStep.deleteMany({where:{pathId:path.id}});await ctx.db.learningPath.delete({where:{id:path.id}});}await ctx?.close();});
 const step={title:'Foundation concepts',objective:'Understand the verification framework.',evidencePrompt:'Explain the learning outcome with evidence.',resourceUrl:'https://www.ctbto.org/',accessNote:'Public reference',reviewDays:30};
 it('protects the catalog and limits path creation to administrators',async()=>{
  await ctx.call('get','/onboarding/paths').expect(401);
  const data={slug:'pilot-'+ctx.suffix,title:'Pilot test path',description:'Test-only onboarding framework',technicalRole:'NDC_ANALYST',steps:[step,{...step,title:'Supervised practice'}]};
  await ctx.call('post','/onboarding/paths',learner.cookie).send(data).expect(403);
  const r=await ctx.call('post','/onboarding/paths',admin.cookie).send(data).expect(201);path=r.body;
 });
 it('enrolls idempotently without allowing third-party assignment',async()=>{
  await ctx.call('post','/onboarding/enrollments',learner.cookie).send({pathId:path.id,userId:other.id}).expect(403);
  const r=await ctx.call('post','/onboarding/enrollments',learner.cookie).send({pathId:path.id}).expect(201);enrollmentId=r.body.id;
  const again=await ctx.call('post','/onboarding/enrollments',learner.cookie).send({pathId:path.id}).expect(201);expect(again.body.id).toBe(enrollmentId);
  await ctx.call('get','/onboarding/team',learner.cookie).expect(403);
 });
 it('enforces prerequisites and protects evidence ownership',async()=>{
  await ctx.call('post',`/onboarding/enrollments/${enrollmentId}/evidence`,learner.cookie).send({stepId:path.steps[1].id,evidence:'Attempting to skip prerequisites.'}).expect(409);
  await ctx.call('post',`/onboarding/enrollments/${enrollmentId}/evidence`,other.cookie).send({stepId:path.steps[0].id,evidence:'Third-party evidence attempt.'}).expect(403);
  const r=await ctx.call('post',`/onboarding/enrollments/${enrollmentId}/evidence`,learner.cookie).send({stepId:path.steps[0].id,evidence:'My supervised practice evidence.'}).expect(201);evidenceId=r.body.id;expect(r.body.status).toBe('PENDING');
  await ctx.call('post',`/onboarding/enrollments/${enrollmentId}/evidence`,learner.cookie).send({stepId:path.steps[0].id,evidence:'Duplicate submission attempt.'}).expect(409);
  const own=await ctx.call('get','/onboarding/enrollments',other.cookie).expect(200);expect(own.body.some((e:any)=>e.id===enrollmentId)).toBe(false);
 });
 it('requires administrator review, preserves history and unlocks the next milestone',async()=>{
  await ctx.call('post',`/onboarding/evidence/${evidenceId}/review`,learner.cookie).send({status:'APPROVED',feedback:'Reviewed practice successfully.'}).expect(403);
  await ctx.call('post',`/onboarding/evidence/${evidenceId}/review`,admin.cookie).send({status:'APPROVED',feedback:'Reviewed practice successfully.'}).expect(201);
  await ctx.call('post',`/onboarding/evidence/${evidenceId}/review`,admin.cookie).send({status:'REJECTED',feedback:'Attempt to overwrite decision.'}).expect(409);
  const r=await ctx.call('get','/onboarding/enrollments',learner.cookie).expect(200);expect(r.body[0].progress.approved).toBe(1);expect(r.body[0].evidence[0].reviewer.id).toBe(admin.id);
  await ctx.call('post',`/onboarding/enrollments/${enrollmentId}/evidence`,learner.cookie).send({stepId:path.steps[1].id,evidence:'Second milestone supervised practice.'}).expect(201);
 });
 it('prevents self-approval even by administrators',async()=>{
  const e=await ctx.call('post','/onboarding/enrollments',admin.cookie).send({pathId:path.id}).expect(201);
  const a=await ctx.call('post',`/onboarding/enrollments/${e.body.id}/evidence`,admin.cookie).send({stepId:path.steps[0].id,evidence:'Administrator learning evidence.'}).expect(201);
  await ctx.call('post',`/onboarding/evidence/${a.body.id}/review`,admin.cookie).send({status:'APPROVED',feedback:'I would approve my own work.'}).expect(403);
 });
});