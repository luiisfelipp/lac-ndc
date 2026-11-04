import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { publicProfile } from '../users/users.service';
import { NdcDto } from './ndcs.dto';
@Injectable()
export class NdcsService {
 constructor(private db: PrismaService) {}
 list() { return this.db.ndc.findMany({ orderBy: [{country:'asc'},{name:'asc'}], include: {_count:{select:{members:true}}} }); }
 async detail(id: string) { const ndc = await this.db.ndc.findUnique({where:{id}, include:{_count:{select:{members:true}},members:{select:publicProfile,orderBy:{fullName:'asc'}}}}); if(!ndc) throw new NotFoundException('NDC no encontrado.'); return ndc; }
 async save(dto: NdcDto, id?: string) {
  try { return id ? await this.db.ndc.update({where:{id},data:dto}) : await this.db.ndc.create({data:dto}); }
  catch(e) { if(e instanceof Prisma.PrismaClientKnownRequestError) { if(e.code==='P2002') throw new ConflictException('Ya existe un NDC con ese nombre y país.'); if(e.code==='P2025') throw new NotFoundException('NDC no encontrado.'); } throw e; }
 }
 async assign(userId: string, ndcId: string | null) {
  try { return await this.db.user.update({where:{id:userId},data:{ndcId},select:publicProfile}); }
  catch(e) { if(e instanceof Prisma.PrismaClientKnownRequestError && ['P2025','P2003'].includes(e.code)) throw new NotFoundException('Miembro o NDC no encontrado.'); throw e; }
 }
}
