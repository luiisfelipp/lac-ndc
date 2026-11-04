import {BadRequestException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {Prisma} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {Identity} from '../auth/auth.guard';
import {authorBrief} from '../posts/posts.service';
import {TrainingDto,TrainingsQuery} from './trainings.dto';
@Injectable()export class TrainingsService{
 constructor(private db:PrismaService){}
 async list(q:TrainingsQuery){
  const now=new Date(),day=new Date(now.toISOString().slice(0,10)+'T00:00:00Z');
  const period:Prisma.TrainingWhereInput=q.period==='all'?{}:{OR:[{timeSpecified:true,startsAt:q.period==='past'?{lt:now}:{gte:now}},{timeSpecified:false,startsAt:q.period==='past'?{lt:day}:{gte:day}}]};
  const where:Prisma.TrainingWhereInput={AND:[period,...(q.mode?[{mode:q.mode}]:[]),...(q.q?[{OR:[{title:{contains:q.q,mode:'insensitive' as const}},{description:{contains:q.q,mode:'insensitive' as const}},{institution:{contains:q.q,mode:'insensitive' as const}}]}]:[])]};
  const[total,items]=await this.db.$transaction([this.db.training.count({where}),this.db.training.findMany({where,include:{creator:{select:authorBrief}},orderBy:[{startsAt:q.period==='past'?'desc':'asc'},{id:'asc'}],skip:(q.page-1)*q.limit,take:q.limit})]);return {items,total,page:q.page,limit:q.limit};
 }
 async detail(id:string){const t=await this.db.training.findUnique({where:{id},include:{creator:{select:authorBrief}}});if(!t)throw new NotFoundException('Capacitación no encontrada.');return t;}
 private data(dto:TrainingDto){const startsAt=new Date(dto.startsAt);if(dto.timeSpecified&&!/(Z|[+-]\d\d:\d\d)$/.test(dto.startsAt))throw new BadRequestException('La hora requiere una zona horaria explícita.');if(!dto.timeSpecified)startsAt.setUTCHours(0,0,0,0);return {...dto,startsAt};}
 create(dto:TrainingDto,user:Identity){return this.db.training.create({data:{...this.data(dto),creatorId:user.id},include:{creator:{select:authorBrief}}});}
 private async owned(id:string,user:Identity){const t=await this.detail(id);if(t.creatorId!==user.id&&user.role!=='ADMIN')throw new ForbiddenException('Solo el creador o un administrador pueden modificar esta capacitación.');return t;}
 async update(id:string,dto:TrainingDto,user:Identity){await this.owned(id,user);return this.db.training.update({where:{id},data:this.data(dto),include:{creator:{select:authorBrief}}});}
 async remove(id:string,user:Identity){await this.owned(id,user);await this.db.training.delete({where:{id}});}
}
