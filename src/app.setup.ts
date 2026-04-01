import { INestApplication, ValidationPipe } from '@nestjs/common';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { createSwaggerDocument } from './config/swagger.config';

export function configureApp(app: INestApplication, enableSwagger = true) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());

  if (enableSwagger) {
    const swaggerDocument = createSwaggerDocument(app);
    createSwaggerDocument.setup(app, swaggerDocument);
  }
}
