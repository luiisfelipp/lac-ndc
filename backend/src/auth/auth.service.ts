import { ConflictException, Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from '../users/user.dto';
import { ownProfile } from '../users/users.service';
export const SESSION_SECONDS = 60 * 60 * 8;
@Injectable()
export class AuthService {
  private readonly dummyHash = argon2.hash(randomUUID(), { type: argon2.argon2id });
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}
  async register(dto: RegisterDto) {
    const { email, password, fullName, country, position, institution, avatarUrl, biography, expertise, technologies, interests, ndcId } = dto;
    if(ndcId && !await this.prisma.ndc.findUnique({where:{id:ndcId}})) throw new NotFoundException('NDC no encontrado.');
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    try {
      return await this.prisma.$transaction(async tx => {
        const user = await tx.user.create({ data: { email, passwordHash, fullName, country, position, institution, avatarUrl, biography, expertise, technologies, interests, ndcId }, select: ownProfile });
        const session = await tx.session.create({ data: { userId: user.id, expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000) } });
        const token = await this.jwt.signAsync({ sub: user.id, sid: session.id });
        return { user, token };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('No se pudo registrar este correo.');
      throw error;
    }
  }
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    const valid = await argon2.verify(user?.passwordHash ?? await this.dummyHash, dto.password);
    if (!user || user.isProvisional || !user.passwordHash || !valid) throw new UnauthorizedException('Correo o contraseña incorrectos.');
    const session = await this.prisma.session.create({ data: { userId: user.id, expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000) } });
    const token = await this.jwt.signAsync({ sub: user.id, sid: session.id });
    const safe = await this.prisma.user.findUniqueOrThrow({where:{id:user.id},select:ownProfile});
    return { user: safe, token };
  }
  async logout(sid: string) { await this.prisma.session.deleteMany({ where: { id: sid } }); }
}
