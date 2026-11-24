import {BadRequestException,ConflictException,NotFoundException} from '@nestjs/common';
import {Prisma,RegionalProfile} from '@prisma/client';
import {RegionalChangesDto,RegionalProfileEditDto} from './region.dto';
export function profileSnapshot(p:RegionalProfile){return {description:p.description,ndcInstitution:p.ndcInstitution,institutions:p.institutions,facilities:p.facilities};}
export function profileEditData(dto:RegionalChangesDto&Partial<RegionalProfileEditDto>){
 const changes:Prisma.RegionalProfileUpdateManyMutationInput={};
 if(dto.description!==undefined)changes.description=dto.description;
 if(dto.ndcInstitution!==undefined)changes.ndcInstitution=dto.ndcInstitution;
 if(dto.institutions!==undefined)changes.institutions=dto.institutions;
 if(dto.facilities!==undefined){const keys=dto.facilities.map(f=>f.code.toUpperCase()+'|'+f.location.trim().toLocaleLowerCase());if(new Set(keys).size!==keys.length)throw new BadRequestException('Hay códigos/localidades de estación repetidos.');changes.facilities=dto.facilities.map(f=>({code:f.code,location:f.location,hostingInstitutions:f.hostingInstitutions}));}
 return changes;
}
export async function recordProfileEdit(tx:Prisma.TransactionClient,code:string,revision:number,dto:RegionalChangesDto&Partial<RegionalProfileEditDto>,actorId:string,reason:string,sourceNote:string){
 const before=await tx.regionalProfile.findUnique({where:{code}});if(!before)throw new NotFoundException('Ficha no encontrada.');if(before.revision!==revision)throw new ConflictException('La ficha cambió. Recarga la versión actual antes de guardar.');
 const changes=profileEditData(dto);const snapshot=profileSnapshot(before);
 if(!Object.entries(changes).some(([key,value])=>JSON.stringify(value)!==JSON.stringify(snapshot[key as keyof typeof snapshot])))throw new BadRequestException('No hay cambios respecto de la ficha actual.');
 const result=await tx.regionalProfile.updateMany({where:{code,revision},data:{...changes,revision:{increment:1}}});if(result.count!==1)throw new ConflictException('La ficha cambió durante la edición. Recárgala para continuar.');
 const after=await tx.regionalProfile.findUniqueOrThrow({where:{code}});
 await tx.regionalProfileChange.create({data:{profileCode:code,revision:after.revision,before:profileSnapshot(before) as Prisma.InputJsonValue,after:profileSnapshot(after) as Prisma.InputJsonValue,actorId,reason,sourceNote}});
 return after;
}