import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, AuthRequest } from '../auth/auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { ProfileDto } from './user.dto';
import { UsersService } from './users.service';
import { Query } from '@nestjs/common';
import { UsersQuery } from './users.query';
@Controller('users') @UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get() list(@Query() q:UsersQuery){return this.users.list(q);}
  @Get('me') me(@Req() req: AuthRequest) { return this.users.me(req.user.id); }
  @Patch('me') update(@Req() req: AuthRequest, @Body() dto: ProfileDto) { return this.users.update(req.user.id, dto); }
  @Get('admin/summary') @UseGuards(RolesGuard) @Roles('ADMIN')
  async summary() { return { members: await this.users.count() }; }
  @Get(':id') profile(@Param('id', ParseUUIDPipe) id: string) { return this.users.profile(id); }
}
