import {ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {Prisma} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {Identity} from '../auth/auth.guard';
import {PostDto,PostsQuery} from './posts.dto';
export const authorBrief={id:true,fullName:true,avatarUrl:true} satisfies Prisma.UserSelect;
@Injectable() export class PostsService {
 constructor(private db:PrismaService){}
 private include(userId:string){return {author:{select:authorBrief},_count:{select:{likes:true,comments:true}},likes:{where:{userId},select:{userId:true}}} satisfies Prisma.PostInclude;}
 private safe<T extends {likes:unknown[]}>(p:T){const {likes,...rest}=p;return {...rest,likedByMe:likes.length>0};}
 async list(q:PostsQuery,userId:string){
  const where:Prisma.PostWhereInput={...(q.q?{OR:[{title:{contains:q.q,mode:'insensitive'}},{content:{contains:q.q,mode:'insensitive'}}]}:{}),...(q.category?{category:q.category}:{}),...(q.tag?{tags:{has:q.tag}}:{})};
  const [total,items]=await this.db.$transaction([this.db.post.count({where}),this.db.post.findMany({where,include:this.include(userId),orderBy:q.sort==='popular'?[{likes:{_count:'desc'}},{createdAt:'desc'},{id:'desc'}]:[{createdAt:'desc'},{id:'desc'}],skip:(q.page-1)*q.limit,take:q.limit})]);
  return {items:items.map(p=>this.safe(p)),total,page:q.page,limit:q.limit};
 }
 async detail(id:string,userId:string){const p=await this.db.post.findUnique({where:{id},include:this.include(userId)});if(!p)throw new NotFoundException('Discusión no encontrada.');return this.safe(p);}
 async create(dto:PostDto,user:Identity){return this.db.post.create({data:{...dto,authorId:user.id},select:{id:true}});}
 async owned(id:string,user:Identity){const post=await this.db.post.findUnique({where:{id}});if(!post)throw new NotFoundException('Discusión no encontrada.');if(post.authorId!==user.id&&user.role!=='ADMIN')throw new ForbiddenException('Solo el autor o un administrador pueden modificar esta discusión.');return post;}
 async update(id:string,dto:PostDto,user:Identity){await this.owned(id,user);await this.db.post.update({where:{id},data:dto});return this.detail(id,user.id);}
 async remove(id:string,user:Identity){await this.owned(id,user);await this.db.post.delete({where:{id}});}
 async like(id:string,user:Identity,liked:boolean){await this.detail(id,user.id);if(liked)await this.db.postLike.upsert({where:{postId_userId:{postId:id,userId:user.id}},update:{},create:{postId:id,userId:user.id}});else await this.db.postLike.deleteMany({where:{postId:id,userId:user.id}});return this.detail(id,user.id);}
 async accept(id:string,commentId:string|null,user:Identity){
  await this.db.$transaction(async tx=>{
   const post=await tx.post.findUnique({where:{id}});if(!post)throw new NotFoundException('Discusión no encontrada.');
   if(post.authorId!==user.id)throw new ForbiddenException('Solo el autor puede aceptar una respuesta.');
   if(commentId&&!await tx.comment.findFirst({where:{id:commentId,postId:id}}))throw new NotFoundException('La respuesta no pertenece a esta discusión.');
   await tx.post.update({where:{id},data:{acceptedAnswerId:commentId}});
  });return this.detail(id,user.id);
 }
}
