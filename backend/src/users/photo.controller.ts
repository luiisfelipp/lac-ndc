import {Body,Controller,Get,HttpCode,Param,ParseUUIDPipe,Post,Req,Res,UseGuards} from '@nestjs/common';
import {Response} from 'express';
import {AuthGuard,AuthRequest} from '../auth/auth.guard';
import {PhotoUploadDto} from './photo.dto';
import {PhotoService} from './photo.service';
@Controller('users') @UseGuards(AuthGuard)
export class PhotoController {
 constructor(private photos:PhotoService){}
 @Post('me/photo') @HttpCode(200)
 save(@Req()req:AuthRequest,@Body()dto:PhotoUploadDto){return this.photos.save(req.user.id,dto.imageBase64);}
 @Get(':id/photo')
 async read(@Param('id',ParseUUIDPipe)id:string,@Res()res:Response){
  const image=await this.photos.read(id);
  res.set({'Content-Type':'image/jpeg','Content-Length':String(image.length),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});
  res.send(image);
 }
}
