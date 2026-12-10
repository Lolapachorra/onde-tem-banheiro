import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { SyncOsmBathroomsUseCase } from '../../application/bathroom/use-cases/sync-osm-bathrooms.usecase';
import ApplicationEnv from '../../config/env';

@Injectable()
export class OsmSyncJob {
  constructor(private readonly syncOsmBathrooms: SyncOsmBathroomsUseCase) {}

  // Desligado por padrão: ligue com OSM_SYNC_ENABLED=true no servidor que deve importar.
  @Cron(ApplicationEnv.OsmSyncCron, {
    name: 'osm-sync',
    timeZone: ApplicationEnv.OsmSyncTimeZone,
    disabled: !ApplicationEnv.OsmSyncEnabled,
    waitForCompletion: true,
  })
  async run(): Promise<void> {
    await this.syncOsmBathrooms.execute();
  }
}
