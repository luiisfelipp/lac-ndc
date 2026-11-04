import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setup } from './setup';
async function bootstrap() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace-')) throw new Error('Configura JWT_SECRET con al menos 32 caracteres aleatorios.');
  if (!process.env.DATABASE_URL?.startsWith('postgresql://')) throw new Error('Configura DATABASE_URL para PostgreSQL.');
  const app = await NestFactory.create(AppModule, { bodyParser: true });
  setup(app);
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
bootstrap().catch(error => { console.error(error.message); process.exitCode = 1; });
