import {Prisma,PrismaClient} from '@prisma/client';
export interface ProvisionalPerson{importKey:string;code:string;country:string;fullName:string;institution:string;email:string|null;declaredRoles:string[];interests:string[];sources:object[];nameVariants:string[]}
export const normalizeIdentity=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const countryKey=(s:string)=>normalizeIdentity(s)==='brazil'?'brasil':normalizeIdentity(s);
export async function importProvisionalMembers(db:PrismaClient,people:ProvisionalPerson[]){
 return db.$transaction(async tx=>{
  const result={created:0,skipped:0,provisionalNdcsCreated:0};const ndcs=await tx.ndc.findMany();const users=await tx.user.findMany({select:{id:true,fullName:true,country:true,email:true,importKey:true}});const groups=new Map<string,string>();
  for(const p of people){
   if(!p.importKey.startsWith('person-v1:')||!p.fullName.trim()||p.fullName.length>120||p.institution.length>180||p.code.length!==2)throw new Error('Revisa el archivo privado: identidad o institución inválida.');
   const email=p.email?.trim().toLowerCase()||null;
   const existing=users.find(u=>u.importKey===p.importKey||(email&&u.email?.toLowerCase()===email)||(normalizeIdentity(u.fullName)===normalizeIdentity(p.fullName)&&countryKey(u.country)===countryKey(p.country)));
   if(existing){result.skipped++;continue;}
   let ndcId=groups.get(p.code);
   if(!ndcId){const sameCountry=ndcs.filter(n=>countryKey(n.country)===countryKey(p.country));let ndc=ndcs.find(n=>n.importKey==='country-members-v1:'+p.code)||(sameCountry.length===1?sameCountry[0]:undefined);
    if(!ndc){const profile=await tx.regionalProfile.findUnique({where:{code:p.code}});const institution=profile?.ndcInstitution&&profile.ndcInstitution.length<=180?profile.ndcInstitution:'Institución responsable por confirmar';ndc=await tx.ndc.create({data:{name:'NDC de '+p.country+' · por validar',country:p.country,institution,isProvisional:true,importKey:'country-members-v1:'+p.code,description:'Agrupación nacional provisional de los perfiles incorporados desde fuentes aportadas al proyecto. La afiliación de cada persona y la responsabilidad institucional requieren validación; no acredita membresía oficial ni autorización CTBTO.'}});ndcs.push(ndc);result.provisionalNdcsCreated++;}
    ndcId=ndc.id;groups.set(p.code,ndcId);
   }
   const provenance={sources:p.sources,nameVariants:p.nameVariants,declaredRoles:p.declaredRoles,affiliationStatus:'PENDING_VALIDATION',possibleAlias:p.nameVariants.length>1};
   const user=await tx.user.create({data:{importKey:p.importKey,fullName:p.fullName,country:p.country,institution:p.institution,email,passwordHash:null,isProvisional:true,role:'USER',ndcId,biography:'Perfil provisional incorporado desde información proporcionada al proyecto. Identidad, institución y afiliación NDC pendientes de validación.'+(p.declaredRoles.length?' Vínculos declarados en las fuentes: '+p.declaredRoles.join('; '):''),interests:p.interests,importProvenance:provenance as Prisma.InputJsonValue},select:{id:true,fullName:true,country:true,email:true,importKey:true}});users.push(user);result.created++;
  }
  return result;
 },{timeout:30000});
}