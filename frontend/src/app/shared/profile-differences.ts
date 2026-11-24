import {ProfileSnapshot} from '../services/region.service';
export function profileDifferences(before:ProfileSnapshot,after:ProfileSnapshot){
 const result:{label:string;before:string;after:string}[]=[];
 for(const [key,label] of [['description','Descripción'],['ndcInstitution','Institución responsable del NDC'],['institutions','Instituciones del directorio']] as const){const a=before[key],b=after[key];if(JSON.stringify(a)!==JSON.stringify(b))result.push({label,before:Array.isArray(a)?a.join('\n'):a||'Por confirmar',after:Array.isArray(b)?b.join('\n'):b||'Por confirmar'});}
 const key=(f:ProfileSnapshot['facilities'][number])=>f.code.toUpperCase()+'|'+f.location.toLocaleLowerCase();
 const keys=new Set([...before.facilities.map(key),...after.facilities.map(key)]);
 for(const id of keys){const a=before.facilities.find(f=>key(f)===id),b=after.facilities.find(f=>key(f)===id);if(JSON.stringify(a)!==JSON.stringify(b)){const f=b||a!;result.push({label:f.code+' · '+f.location,before:a?a.hostingInstitutions.join('\n')||'Anfitrión por confirmar':'Sin registro',after:b?b.hostingInstitutions.join('\n')||'Anfitrión por confirmar':'Registro retirado'});}}
 return result;
}