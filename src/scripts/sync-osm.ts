import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SyncOsmBathroomsUseCase } from '../application/bathroom/use-cases/sync-osm-bathrooms.usecase';

async function main() {
  const regions = process.argv.slice(2);
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const results = await app.get(SyncOsmBathroomsUseCase).execute(regions.length > 0 ? regions : undefined);

    const failed = results.filter((r) => r.status !== 'ok');
    process.exitCode = failed.length > 0 ? 1 : 0;
  } finally {
    await app.close();
  }
}

void main();
