import {Body,Controller,Get,Module,Param,ParseUUIDPipe,Post,Req,UseGuards} from '@nestjs/common';
import {AuthGuard,AuthRequest} from '../auth/auth.guard';
import {Roles,RolesGuard} from '../auth/roles.guard';
import {EnrollmentDto,EvidenceDto,PathDto,ReviewDto} from './onboarding.dto';
import {OnboardingService} from './onboarding.service';
@Controller('onboarding') @UseGuards(AuthGuard) class OnboardingController{
 constructor(private onboarding:OnboardingService){}
 @Get('paths')paths(){return this.onboarding.paths();}
 @Post('paths') @UseGuards(RolesGuard) @Roles('ADMIN')create(@Body()dto:PathDto){return this.onboarding.create(dto);}
 @Get('enrollments')mine(@Req()r:AuthRequest){return this.onboarding.list(r.user);}
 @Get('team') @UseGuards(RolesGuard) @Roles('ADMIN')team(@Req()r:AuthRequest){return this.onboarding.list(r.user,true);}
 @Post('enrollments')enroll(@Body()dto:EnrollmentDto,@Req()r:AuthRequest){return this.onboarding.enroll(dto,r.user);}
 @Post('enrollments/:id/evidence')submit(@Param('id',ParseUUIDPipe)id:string,@Body()dto:EvidenceDto,@Req()r:AuthRequest){return this.onboarding.submit(id,dto,r.user);}
 @Post('evidence/:id/review') @UseGuards(RolesGuard) @Roles('ADMIN')review(@Param('id',ParseUUIDPipe)id:string,@Body()dto:ReviewDto,@Req()r:AuthRequest){return this.onboarding.review(id,dto,r.user);}
}
@Module({controllers:[OnboardingController],providers:[OnboardingService]})export class OnboardingModule{}
