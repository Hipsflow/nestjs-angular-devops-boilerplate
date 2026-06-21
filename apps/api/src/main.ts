import { ConsoleLogger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';
import type { Environment } from './config/configuration';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({ json: true, colors: false }),
  });
  const config = app.get(ConfigService<Environment, true>);

  const correlationIds = new CorrelationIdMiddleware();
  app.use((request: Request, response: Response, next: NextFunction) =>
    correlationIds.use(request, response, next),
  );
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: config.get('corsOrigins', { infer: true }),
    credentials: false,
  });
  app.enableShutdownHooks();

  const documentConfig = new DocumentBuilder()
    .setTitle('DevOps Boilerplate API')
    .setDescription('Reference API for the NestJS and Angular boilerplate')
    .setVersion(config.get('version', { infer: true }))
    .build();
  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, documentConfig),
  );

  await app.listen(config.get('port', { infer: true }), '0.0.0.0');
}

void bootstrap();
