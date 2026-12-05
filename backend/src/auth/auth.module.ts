import {RegistrationService} from './registration.service';
import {RegistrationController} from './registration.controller';
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
@Global()
@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => ({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '8h', algorithm: 'HS256', issuer: 'lac-api', audience: 'lac-web' }, verifyOptions: { issuer: 'lac-api', audience: 'lac-web' } }) })],
  controllers: [AuthController,RegistrationController], providers: [RegistrationService,AuthService, AuthGuard, RolesGuard], exports: [AuthGuard, RolesGuard, JwtModule]
})
export class AuthModule {}
