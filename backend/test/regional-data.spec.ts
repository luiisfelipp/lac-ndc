import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const data=JSON.parse(readFileSync(join(__dirname,'../prisma/data/lac-regional.json'),'utf8'));
describe('Regional baseline data contract',()=>{
 it('preserves documented coverage, consolidation and time period',()=>{expect(data.profiles).toHaveLength(14);expect(new Set(data.profiles.map((p:any)=>p.code)).size).toBe(14);expect(data.rawResponses).toBe(21);expect(data.uniqueRespondents).toBe(20);expect(data.responsePeriod.to).toMatch(/^2025-09-16/);expect(data.institutionRows).toBe(49);expect(data.uniqueFacilityRecords).toBe(41);});
 it('separates station hosts from NDC authorities and excludes contact fields',()=>{
  expect(data.profiles.filter((p:any)=>p.ndcInstitution).map((p:any)=>p.code).sort()).toEqual(['BO','CL','GT','PY']);
  function check(value:any){if(Array.isArray(value))return value.forEach(check);if(value&&typeof value==='object')for(const[k,v]of Object.entries(value)){expect(['email','phone','fullName','name','whatsapp','respondents']).not.toContain(k);check(v);}}
  check(data);expect(JSON.stringify(data)).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
 });
 it('bounds needs by their denominator and preserves source coordinates',()=>{for(const n of data.priorities)expect(n.mentions).toBeLessThanOrEqual(20);expect(data.priorities.filter((n:any)=>n.mentions===13).map((n:any)=>n.key).sort()).toEqual(['NETWORKING','RESEARCH','TRAINING']);for(const p of data.profiles){expect(p.sources.length).toBeGreaterThan(0);for(const s of p.sources){expect(s.sha256).toMatch(/^[a-f0-9]{64}$/);expect(s.row).toBeGreaterThan(1);expect(s.file).not.toContain('\\');}}});
});