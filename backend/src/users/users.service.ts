import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProfileDto } from './user.dto';
import { UsersQuery } from './users.query';
export const publicProfile = { id: true, isProvisional: true, fullName: true, country: true, position: true, institution: true, avatarUrl: true, biography: true, expertise: true, technologies: true, interests: true, createdAt: true, updatedAt: true, ndcId: true, ndc: {select:{id:true,name:true,country:true,isProvisional:true}} } satisfies Prisma.UserSelect;
export const ownProfile = { ...publicProfile, email: true, role: true } satisfies Prisma.UserSelect;
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async list(q:UsersQuery){
    const where:Prisma.UserWhereInput={...(q.ndcId?{ndcId:q.ndcId}:{}),...(q.country?{country:{contains:q.country,mode:'insensitive'}}:{}),...(q.expertise?{expertise:{has:q.expertise}}:{}),...(q.q?{OR:['fullName','position','institution','biography'].map(field=>({[field]:{contains:q.q,mode:'insensitive'}}))}:{})};
    const[total,items]=await this.prisma.$transaction([this.prisma.user.count({where}),this.prisma.user.findMany({where,select:publicProfile,orderBy:[{fullName:'asc'},{id:'asc'}],take:q.limit,skip:(q.page-1)*q.limit})]);return {items,total,page:q.page,limit:q.limit};
  }
  async me(id: string) { const user = await this.prisma.user.findUnique({ where: { id }, select: ownProfile }); if (!user) throw new NotFoundException(); return user; }
  async profile(id: string) { const user = await this.prisma.user.findUnique({ where: { id }, select: publicProfile }); if (!user) throw new NotFoundException('Perfil no encontrado.'); return user; }
  async update(id: string, dto: ProfileDto) {
    // Explicit allowlist: no role, email, password, ID, or third-party ownership fields.
    const { fullName, country, position, institution, avatarUrl, biography, expertise, technologies, interests, ndcId } = dto;
    if(ndcId && !await this.prisma.ndc.findUnique({where:{id:ndcId}})) throw new NotFoundException('NDC no encontrado.');
    return this.prisma.user.update({ where: { id }, data: { fullName, country, position, institution, avatarUrl, biography, expertise, technologies, interests, ndcId }, select: ownProfile });
  }
  count() { return this.prisma.user.count(); }
}
