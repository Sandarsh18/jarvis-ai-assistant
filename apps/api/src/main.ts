import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { PrismaService } from './common/prisma.service';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  
  const configService = app.get(ConfigService);
  const prismaService = app.get(PrismaService);
  
  // Logger
  app.useLogger(app.get(Logger));
  
  // Security
  app.use(helmet());
  app.enableCors({
    origin: configService.get('CORS_ORIGIN'),
    credentials: true,
  });
  
  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  
  // Prisma shutdown hook
  await prismaService.enableShutdownHooks(app);
  
  const port = configService.get('PORT', { infer: true });
  await app.listen(port);
  
  console.log(`🚀 API running on http://localhost:${port}`);
}
bootstrap();
