import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { NdcsModule } from './ndcs/ndcs.module';
import { PostsModule } from './posts/posts.module';
import { CommentsModule } from './comments/comments.module';
import { TrainingsModule } from './trainings/trainings.module';
@Module({ imports: [PrismaModule, AuthModule, UsersModule, NdcsModule, PostsModule, CommentsModule, TrainingsModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }])], providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }] })
export class AppModule {}
