import { ForbiddenException, INestApplication, ValidationPipe } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
export function setup(app: INestApplication) {
  const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:4200';
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ origin, credentials: true });
  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && (req.headers.origin !== origin || !req.is('application/json'))) {
      return next(new ForbiddenException('Origen o formato de solicitud no permitido.'));
    }
    next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, forbidUnknownValues: true }));
}
