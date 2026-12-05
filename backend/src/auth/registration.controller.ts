import {Controller,Get,Post,Param,ParseUUIDPipe,Req,UseGuards} from '@nestjs/common';
import {AuthGuard,AuthRequest} from './auth.guard';
import {Roles,RolesGuard} from './roles.guard';
import {RegistrationService} from './registration.service';
@Controller('admin/registrations') @UseGuards(AuthGuard,RolesGuard) @Roles('ADMIN')
export class RegistrationController {
 constructor(private service:RegistrationService){}
 @Get() list(){return this.service.list();}
 @Post(':id/approve') approve(@Param('id',ParseUUIDPipe)id:string,@Req()req:AuthRequest){return this.service.review(id,req.user.id,true);}
 @Post(':id/reject') reject(@Param('id',ParseUUIDPipe)id:string,@Req()req:AuthRequest){return this.service.review(id,req.user.id,false);}
}
