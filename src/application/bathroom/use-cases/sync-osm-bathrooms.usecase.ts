import { Inject, Injectable, Logger } from '@nestjs/common';
import ApplicationEnv from '../../../config/env';
import { BRAZIL_REGIONS } from '../../../domain/bathroom/brazil-regions';
import type { Bathroom } from '../../../domain/bathroom/entities/bathroom.entity';
import { BathroomSource } from '../../../domain/bathroom/enums/bathroom-source.enum';
import type { BathroomRepository } from '../../../domain/bathroom/repositories/bathroom.repository';
import { BATHROOM_DI } from '../di-tokens';
import type { BathroomExternalSource } from '../ports/bathroom-external-source';

export type RegionSyncResult =
  | {
      region: string;
      status: 'ok';
      imported: number;
      deactivated: number;
      dataTimestamp: Date;
    }
  | { region: string; status: 'skipped'; reason: string }
  | { region: string; status: 'failed'; reason: string };

@Injectable()
export class SyncOsmBathroomsUseCase {
  private readonly logger = new Logger(SyncOsmBathroomsUseCase.name);
  private running = false;

  constructor(
    @Inject(BATHROOM_DI.BathroomExternalSource) private readonly osm: BathroomExternalSource,
    @Inject(BATHROOM_DI.BathroomRepository) private readonly bathrooms: BathroomRepository,
  ) {}

  async execute(regions: readonly string[] = BRAZIL_REGIONS): Promise<RegionSyncResult[]> {
    if (this.running) {
      this.logger.warn('Sincronização já em andamento; ignorando.');
      return [];
    }

    this.running = true;
    try {
      const results: RegionSyncResult[] = [];

      for (const [index, region] of regions.entries()) {
        if (index > 0) await sleep(ApplicationEnv.OsmSyncDelayBetweenRegionsMs);
        const result = await this.syncRegion(region);
        results.push(result);
        if (result.status === 'ok') this.logger.log(describe(result));
        else this.logger.warn(describe(result));
      }

      const ok = results.filter((r) => r.status === 'ok').length;
      this.logger.log(`Sincronização do OSM terminou: ${ok}/${results.length} estados atualizados.`);
      return results;
    } finally {
      this.running = false;
    }
  }

  private async syncRegion(region: string): Promise<RegionSyncResult> {
    const startedAt = new Date();

    let fetched: Bathroom[];
    let dataTimestamp: Date;
    try {
      ({ bathrooms: fetched, dataTimestamp } = await this.osm.fetchRegion(region));
    } catch (error) {
      return {
        region,
        status: 'failed',
        reason: error instanceof Error ? error.message : String(error),
      };
    }

    const bathrooms = uniqueBySourceId(fetched);
    const previous = await this.bathrooms.countActiveBySourceRegion(BathroomSource.OSM, region);

    // Uma queda grande é mais provável de ser problema na instância do que banheiros sumindo.
    if (previous > 0 && bathrooms.length < previous * ApplicationEnv.OsmSyncMinRatioToPrevious) {
      return {
        region,
        status: 'skipped',
        reason: `veio com ${bathrooms.length} banheiros, eram ${previous}; mantendo os dados atuais`,
      };
    }

    await this.bathrooms.upsertFromSource(bathrooms, region, startedAt);

    const cutoff = new Date(startedAt.getTime() - ApplicationEnv.OsmSyncDeactivateAfterDays * 86_400_000);
    const deactivated = await this.bathrooms.deactivateNotSeenSince(BathroomSource.OSM, region, cutoff);

    return {
      region,
      status: 'ok',
      imported: bathrooms.length,
      deactivated,
      dataTimestamp,
    };
  }
}

function uniqueBySourceId(bathrooms: Bathroom[]): Bathroom[] {
  const bySourceId = new Map<string, Bathroom>();
  for (const bathroom of bathrooms) {
    if (bathroom.sourceId) bySourceId.set(bathroom.sourceId, bathroom);
  }
  return [...bySourceId.values()];
}

function describe(result: RegionSyncResult): string {
  switch (result.status) {
    case 'ok':
      return `${result.region}: ${result.imported} banheiros, ${result.deactivated} desativados (dados de ${result.dataTimestamp.toISOString()})`;
    case 'skipped':
      return `${result.region}: ignorado (${result.reason})`;
    case 'failed':
      return `${result.region}: falhou (${result.reason})`;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
