import {Body,Controller,Delete,Get,HttpCode,Param,ParseUUIDPipe,Post,Req,UseGuards} from '@nestjs/common';
import {AuthGuard,AuthRequest} from '../auth/auth.guard';
import {CommentDto} from './comments.dto';
import {CommentsService} from './comments.service';
@Controller() @UseGuards(AuthGuard)export class CommentsController{
 constructor(private comments:CommentsService){}
 @Get('posts/:id/comments')list(@Param('id',ParseUUIDPipe)id:string){return this.comments.list(id);}
 @Post('posts/:id/comments')create(@Param('id',ParseUUIDPipe)id:string,@Body()dto:CommentDto,@Req()r:AuthRequest){return this.comments.create(id,dto,r.user);}
 @Delete('comments/:id')@HttpCode(204)remove(@Param('id',ParseUUIDPipe)id:string,@Req()r:AuthRequest){return this.comments.remove(id,r.user);}
}
