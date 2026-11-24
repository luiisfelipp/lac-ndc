import {Body,Controller,Get,Module,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {AuthGuard,AuthRequest} from '../auth/auth.guard';
import {Roles,RolesGuard} from '../auth/roles.guard';
import {RegionService} from './region.service';
import {RegionalContributionDto,RegionalQuery,RegionalReviewDto,RegionalValidationDto,RegionalProfileEditDto} from './region.dto';
@Controller('region')@UseGuards(AuthGuard)class RegionController{
 constructor(private region:RegionService){}
 @Get('baseline')baseline(){return this.region.dataset();}
 @Get('countries')countries(){return this.region.profiles();}
 @Get('countries/:code')country(@Param('code')code:string){return this.region.detail(code);}
 @Patch('countries/:code')@UseGuards(RolesGuard)@Roles('ADMIN')edit(@Param('code')code:string,@Body()dto:RegionalProfileEditDto,@Req()r:AuthRequest){return this.region.edit(code,dto,r.user);}
 @Get('contributions')list(@Query()q:RegionalQuery,@Req()r:AuthRequest){return this.region.contributions(q,r.user);}
 @Post('contributions')contribute(@Body()dto:RegionalContributionDto,@Req()r:AuthRequest){return this.region.contribute(dto,r.user);}
 @Post('contributions/:id/review')@UseGuards(RolesGuard)@Roles('ADMIN')review(@Param('id',ParseUUIDPipe)id:string,@Body()dto:RegionalReviewDto,@Req()r:AuthRequest){return this.region.review(id,dto,r.user);}
 @Post('countries/:code/validations')@UseGuards(RolesGuard)@Roles('ADMIN')validate(@Param('code')code:string,@Body()dto:RegionalValidationDto,@Req()r:AuthRequest){return this.region.validate(code,dto,r.user);}
}
@Module({controllers:[RegionController],providers:[RegionService]})export class RegionModule{}