import { Body, Controller, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuthService, SESSION_SECONDS } from './auth.service';
import { AuthGuard, AuthRequest } from './auth.guard';
import { LoginDto, RegisterDto } from '../users/user.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  private cookie(res: Response, token: string) { res.cookie('lac_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api', maxAge: SESSION_SECONDS * 1000 }); }
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) { const result = await this.auth.register(dto); if('pendingApproval' in result){res.status(202);return result;} this.cookie(res, result.token); return result.user; }
  @Post('login') @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) { const result = await this.auth.login(dto); this.cookie(res, result.token); return result.user; }
  @Post('logout') @UseGuards(AuthGuard) @HttpCode(204)
  async logout(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) { await this.auth.logout(req.user.sid); res.clearCookie('lac_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api' }); }
}
