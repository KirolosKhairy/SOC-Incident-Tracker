import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);

  app.enableCors();
  await app.listen(port, '0.0.0.0');
  console.log('SOC Incident Tracker API listening on http://localhost:' + port);
}

void bootstrap();
