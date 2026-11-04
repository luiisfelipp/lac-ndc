import {Body,Controller,Delete,Get,HttpCode,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {AuthGuard,AuthRequest} from '../auth/auth.guard';
import {TrainingDto,TrainingsQuery} from './trainings.dto';
import {TrainingsService} from './trainings.service';
@Controller('trainings')@UseGuards(AuthGuard)export class TrainingsController{
 constructor(private trainings:TrainingsService){}
 @Get()list(@Query()q:TrainingsQuery){return this.trainings.list(q);}
 @Get(':id')detail(@Param('id',ParseUUIDPipe)id:string){return this.trainings.detail(id);}
 @Post()create(@Body()dto:TrainingDto,@Req()r:AuthRequest){return this.trainings.create(dto,r.user);}
 @Patch(':id')update(@Param('id',ParseUUIDPipe)id:string,@Body()dto:TrainingDto,@Req()r:AuthRequest){return this.trainings.update(id,dto,r.user);}
 @Delete(':id')@HttpCode(204)remove(@Param('id',ParseUUIDPipe)id:string,@Req()r:AuthRequest){return this.trainings.remove(id,r.user);}
}
