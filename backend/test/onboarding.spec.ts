import {learningProgress} from '../src/onboarding/onboarding.service';
import {plainToInstance} from 'class-transformer';
import {validate} from 'class-validator';
import {EvidenceDto,ReviewDto,PathDto} from '../src/onboarding/onboarding.dto';
describe('Learning progression and retention',()=>{
 it('distinguishes submission from approval and expiration from historical completion',()=>{
  const steps=[{id:'a',reviewDays:30},{id:'b',reviewDays:null}],now=new Date('2026-11-16T00:00:00Z');
  const p=learningProgress(steps,[{stepId:'a',status:'APPROVED',reviewedAt:new Date('2026-10-01T00:00:00Z')},{stepId:'b',status:'PENDING',reviewedAt:null}],now);
  expect(p.approved).toBe(1);expect(p.current).toBe(0);expect(p.reviewDue).toBe(1);expect(p.steps[1].approved).toBe(false);
 });
 it('retains approval history and uses the latest approved reassessment date',()=>{
  const p=learningProgress([{id:'a',reviewDays:30}],[{stepId:'a',status:'APPROVED',reviewedAt:new Date('2026-10-01')},{stepId:'a',status:'APPROVED',reviewedAt:new Date('2026-11-10')}],new Date('2026-11-16'));
  expect(p.current).toBe(1);expect(p.steps[0].reviewDueAt?.toISOString()).toBe('2026-12-10T00:00:00.000Z');
 });
 it('rejects forged approval fields on evidence and incomplete review decisions',async()=>{
  const errors=await validate(plainToInstance(EvidenceDto,{stepId:'b90c8201-40f1-4001-8001-1d2ccf393a71',evidence:'Practice report',status:'APPROVED'}),{whitelist:true,forbidNonWhitelisted:true});expect(errors.some(e=>e.property==='status')).toBe(true);
  expect((await validate(plainToInstance(ReviewDto,{status:'PENDING',feedback:'ok'}))).length).toBeGreaterThan(0);
 });
 it('requires nonempty learning paths',async()=>{expect((await validate(plainToInstance(PathDto,{slug:'pilot-v1',title:'Example path',description:'A learning pilot',technicalRole:'NDC_ANALYST',steps:[]}))).some(e=>e.property==='steps')).toBe(true);});
});