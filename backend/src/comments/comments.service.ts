import {ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import {Identity} from '../auth/auth.guard';
import {authorBrief} from '../posts/posts.service';
import {CommentDto} from './comments.dto';
@Injectable()export class CommentsService{
 constructor(private db:PrismaService){}
 async list(postId:string){if(!await this.db.post.findUnique({where:{id:postId}}))throw new NotFoundException('Discusión no encontrada.');return this.db.comment.findMany({where:{postId},include:{author:{select:authorBrief},parent:{select:{id:true,author:{select:authorBrief}}}},orderBy:[{createdAt:'asc'},{id:'asc'}]});}
 async create(postId:string,dto:CommentDto,user:Identity){
  if(!await this.db.post.findUnique({where:{id:postId}}))throw new NotFoundException('Discusión no encontrada.');
  if(dto.parentId&&!await this.db.comment.findFirst({where:{id:dto.parentId,postId}}))throw new NotFoundException('La respuesta original no pertenece a esta discusión.');
  return this.db.comment.create({data:{postId,authorId:user.id,content:dto.content,parentId:dto.parentId},include:{author:{select:authorBrief}}});
 }
 async remove(id:string,user:Identity){const c=await this.db.comment.findUnique({where:{id}});if(!c)throw new NotFoundException('Comentario no encontrado.');if(c.authorId!==user.id&&user.role!=='ADMIN')throw new ForbiddenException('No puedes eliminar este comentario.');await this.db.comment.delete({where:{id}});}
}
