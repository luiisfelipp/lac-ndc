import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
export type Identity = { id: string; sid: string; role: Role };
export type AuthRequest = Request & { user: Identity };
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly prisma: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    try {
      const token: unknown = request.cookies?.lac_session;
      if (typeof token !== 'string') throw new Error();
      const payload = await this.jwt.verifyAsync<{ sub: string; sid: string }>(token, { algorithms: ['HS256'] });
      if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string') throw new Error();
      const session = await this.prisma.session.findUnique({ where: { id: payload.sid }, include: { user: { select: { role: true, isProvisional: true } } } });
      if (!session || session.user.isProvisional || session.userId !== payload.sub || session.expiresAt <= new Date()) throw new Error();
      request.user = { id: payload.sub, sid: payload.sid, role: session.user.role };
      return true;
    } catch { throw new UnauthorizedException('Inicia sesión para continuar.'); }
  }
}
