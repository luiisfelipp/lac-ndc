import { PhotoController } from './photo.controller';
import { PhotoService } from './photo.service';
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
@Module({ providers: [UsersService, PhotoService], controllers: [PhotoController, UsersController] })
export class UsersModule {}
