import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { MembershipDto, NdcDto } from './ndcs.dto';
import { NdcsService } from './ndcs.service';
@Controller('ndcs')
export class NdcsController {
 constructor(private ndcs: NdcsService) {}
 // Public minimal directory allows selecting an existing NDC during registration.
 @Get('options') async options() { return (await this.ndcs.list()).map(({id,name,country})=>({id,name,country})); }
 @Get() @UseGuards(AuthGuard) list() { return this.ndcs.list(); }
 @Get(':id') @UseGuards(AuthGuard) detail(@Param('id',ParseUUIDPipe) id:string) { return this.ndcs.detail(id); }
 @Post() @UseGuards(AuthGuard,RolesGuard) @Roles('ADMIN') create(@Body() dto:NdcDto) { return this.ndcs.save(dto); }
 @Patch(':id') @UseGuards(AuthGuard,RolesGuard) @Roles('ADMIN') update(@Param('id',ParseUUIDPipe) id:string,@Body() dto:NdcDto) { return this.ndcs.save(dto,id); }
 @Patch('members/:userId') @UseGuards(AuthGuard,RolesGuard) @Roles('ADMIN') assign(@Param('userId',ParseUUIDPipe) id:string,@Body() dto:MembershipDto) { return this.ndcs.assign(id,dto.ndcId ?? null); }
}
