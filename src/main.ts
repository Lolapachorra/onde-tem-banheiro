import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import ApplicationEnv from './config/env';
import { ExceptionsFilter } from './infra/shared/helpers/exceptions-filter.helper';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: '*' });

  if (ApplicationEnv.AppEnv !== 'production') {
    const config = new DocumentBuilder()
      .setVersion('1.0')
      .setTitle('Api Onde Tem Banheiro')
      .setDescription('Busca de banheiros públicos (OpenStreetMap + contribuições)')
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, documentFactory);
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new ExceptionsFilter());

  await app.listen(ApplicationEnv.Port);
}
bootstrap();
