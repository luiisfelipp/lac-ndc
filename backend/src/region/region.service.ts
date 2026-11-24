import {recordProfileEdit} from './profile-edit';
import {BadRequestException,ConflictException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {Prisma} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {Identity} from '../auth/auth.guard';
import {RegionalContributionDto,RegionalQuery,RegionalReviewDto,RegionalValidationDto,RegionalProfileEditDto} from './region.dto';
const person={id:true,fullName:true};
@Injectable()export class RegionService {
 constructor(private db:PrismaService){}
 async dataset(){return this.db.regionalDataset.findUnique({where:{id:'lac-baseline-v1'}});}
 async profiles(){const profiles=await this.db.regionalProfile.findMany({orderBy:{country:'asc'},include:{validations:{orderBy:{createdAt:'desc'},take:1,include:{validator:{select:person}}}}});return profiles.map(({validations,...p})=>({...p,validation:validations[0]?.revision===p.revision?validations[0]:null}));}
 async detail(code:string){const p=await this.db.regionalProfile.findUnique({where:{code},include:{changeHistory:{orderBy:{revision:'desc'},include:{actor:{select:person}}},validations:{orderBy:{createdAt:'desc'},include:{validator:{select:person}}}}});if(!p)throw new NotFoundException('Ficha de país no encontrada.');return {...p,validation:p.validations.find(v=>v.revision===p.revision)||null};}
 async contribute(dto:RegionalContributionDto,user:Identity){
  const profile=dto.profileCode?await this.db.regionalProfile.findUnique({where:{code:dto.profileCode}}):null;if(dto.profileCode&&!profile)throw new NotFoundException('Ficha no encontrada.');
  const changes={...(dto.changes?.description!==undefined?{description:dto.changes.description}:{}),...(dto.changes?.ndcInstitution!==undefined?{ndcInstitution:dto.changes.ndcInstitution}:{})};
  if(dto.kind==='CORRECTION'&&(!profile||!Object.keys(changes).length))throw new BadRequestException('Una corrección requiere país y al menos un cambio.');
  if(dto.kind!=='CORRECTION'&&dto.changes)throw new BadRequestException('Solo las correcciones admiten cambios de ficha.');
  // Never trust identity, review state or base revision supplied by the client.
  return this.db.regionalContribution.create({data:{kind:dto.kind,theme:dto.theme,content:dto.content,profileCode:dto.profileCode,authorId:user.id,baseRevision:profile?.revision,changes:dto.kind==='CORRECTION'?changes:undefined}});
 }
 async contributions(q:RegionalQuery,user:Identity){
  if(q.status&& !['APPROVED','MINE'].includes(q.status)&&user.role!=='ADMIN')throw new ForbiddenException('Solo administradores pueden revisar aportes de terceros.');
  const where:Prisma.RegionalContributionWhereInput={...(q.profileCode?{profileCode:q.profileCode}:{}),...(q.theme?{theme:q.theme}:{}),...(q.status==='MINE'?{authorId:user.id}:{status:(q.status||'APPROVED') as 'APPROVED'|'PENDING'|'REJECTED'})};
  const [total,items]=await this.db.$transaction([this.db.regionalContribution.count({where}),this.db.regionalContribution.findMany({where,include:{author:{select:person},reviewer:{select:person},profile:{select:{code:true,country:true}}},orderBy:[{createdAt:'desc'},{id:'desc'}],take:20,skip:(q.page-1)*20})]);return {total,items,page:q.page,limit:20};
 }
 async review(id:string,dto:RegionalReviewDto,user:Identity){
  if(user.role!=='ADMIN')throw new ForbiddenException();return this.db.$transaction(async tx=>{
   const c=await tx.regionalContribution.findUnique({where:{id}});if(!c)throw new NotFoundException('Aporte no encontrado.');if(c.authorId===user.id)throw new ForbiddenException('Otro administrador debe revisar tu aporte.');if(c.status!=='PENDING')throw new ConflictException('La decisión ya fue registrada.');
   if(dto.status==='APPROVED'&&c.kind==='CORRECTION'){
    const changes=c.changes as {description?:string;ndcInstitution?:string|null};
    await recordProfileEdit(tx,c.profileCode!,c.baseRevision!,changes,user.id,dto.feedback,c.content);
   }
   const r=await tx.regionalContribution.updateMany({where:{id,status:'PENDING'},data:{status:dto.status,feedback:dto.feedback,reviewerId:user.id,reviewedAt:new Date()}});if(r.count!==1)throw new ConflictException('La decisión ya fue registrada.');return {reviewed:true};
  });
 }
 async edit(code:string,dto:RegionalProfileEditDto,user:Identity){if(user.role!=='ADMIN')throw new ForbiddenException();return this.db.$transaction(tx=>recordProfileEdit(tx,code,dto.expectedRevision,dto,user.id,dto.reason,dto.sourceNote));}
 async validate(code:string,dto:RegionalValidationDto,user:Identity){if(user.role!=='ADMIN')throw new ForbiddenException();const p=await this.db.regionalProfile.findUnique({where:{code}});if(!p)throw new NotFoundException('Ficha no encontrada.');if(p.revision!==dto.expectedRevision)throw new ConflictException('La ficha cambió: vuelve a revisarla.');return this.db.regionalValidation.create({data:{profileCode:code,revision:p.revision,note:dto.note,validatorId:user.id}});}
}