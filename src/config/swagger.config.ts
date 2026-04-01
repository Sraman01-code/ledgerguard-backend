import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

function createDocument(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('LedgerGuard API')
    .setDescription('Finance Data Processing and Access Control Backend')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  return SwaggerModule.createDocument(app, config);
}

createDocument.setup = (app: INestApplication, document: ReturnType<typeof createDocument>) => {
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
};

export const createSwaggerDocument = createDocument;
