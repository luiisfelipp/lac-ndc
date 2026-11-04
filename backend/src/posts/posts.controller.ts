import {Body,Controller,Delete,Get,HttpCode,Param,ParseUUIDPipe,Patch,Post,Put,Query,Req,UseGuards} from '@nestjs/common';
import {AuthGuard,AuthRequest} from '../auth/auth.guard';
import {PostsService} from './posts.service';
import {AcceptedDto,PostDto,PostsQuery} from './posts.dto';
@Controller('posts') @UseGuards(AuthGuard) export class PostsController {
 constructor(private posts:PostsService){}
 @Get() list(@Query() q:PostsQuery,@Req() r:AuthRequest){return this.posts.list(q,r.user.id);}
 @Get(':id') detail(@Param('id',ParseUUIDPipe) id:string,@Req() r:AuthRequest){return this.posts.detail(id,r.user.id);}
 @Post() create(@Body() dto:PostDto,@Req() r:AuthRequest){return this.posts.create(dto,r.user);}
 @Patch(':id') update(@Param('id',ParseUUIDPipe) id:string,@Body() dto:PostDto,@Req() r:AuthRequest){return this.posts.update(id,dto,r.user);}
 @Delete(':id') @HttpCode(204) remove(@Param('id',ParseUUIDPipe) id:string,@Req() r:AuthRequest){return this.posts.remove(id,r.user);}
 @Put(':id/like') like(@Param('id',ParseUUIDPipe) id:string,@Req() r:AuthRequest){return this.posts.like(id,r.user,true);}
 @Delete(':id/like') unlike(@Param('id',ParseUUIDPipe) id:string,@Req() r:AuthRequest){return this.posts.like(id,r.user,false);}
 @Put(':id/accepted-answer') accept(@Param('id',ParseUUIDPipe) id:string,@Body() dto:AcceptedDto,@Req() r:AuthRequest){return this.posts.accept(id,dto.commentId??null,r.user);}
}
