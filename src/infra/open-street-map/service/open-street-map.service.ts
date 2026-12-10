import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import type {
  BathroomExternalSource,
  ExternalRegionSnapshot,
} from '../../../application/bathroom/ports/bathroom-external-source';
import ApplicationEnv from '../../../config/env';
import type { Bathroom } from '../../../domain/bathroom/entities/bathroom.entity';
import { OsmBathroomMapper } from '../mappers/osm-bathroom.mapper';
import { OSMResponse } from '../api/osm-bathrooms';

export class OverpassError extends Error {}

const ROUNDS = 3;
const BACKOFF_BETWEEN_ROUNDS_MS = [30_000, 90_000];

@Injectable()
export class OpenStreetMapService implements BathroomExternalSource {
  private readonly logger = new Logger(OpenStreetMapService.name);
  private readonly http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      timeout: ApplicationEnv.OverpassRequestTimeoutMs,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': ApplicationEnv.OverpassUserAgent,
      },
      // A resposta pode ser HTML de erro; quem valida é o parseResponse.
      responseType: 'text',
      transformResponse: (data: unknown) => data,
    });
  }

  async fetchRegion(regionCode: string): Promise<ExternalRegionSnapshot> {
    const query = this.buildRegionQuery(regionCode);
    const failures: string[] = [];

    for (let round = 0; round < ROUNDS; round++) {
      for (const url of ApplicationEnv.OverpassUrls) {
        try {
          const response = await this.execute(url, query);
          return this.toSnapshot(response);
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          failures.push(`${new URL(url).host}: ${reason}`);
          this.logger.warn(`${regionCode} falhou em ${new URL(url).host} (rodada ${round + 1}/${ROUNDS}): ${reason}`);
        }
      }

      const backoff = BACKOFF_BETWEEN_ROUNDS_MS[round];
      if (backoff !== undefined) await sleep(backoff);
    }

    throw new OverpassError(`Nenhuma instância do Overpass respondeu para ${regionCode}: ${failures.join(' | ')}`);
  }

  private buildRegionQuery(regionCode: string): string {
    // `nwr` inclui banheiros mapeados como área (way/relation); `center` dá a coordenada deles.
    return `
      [out:json][timeout:180];
      area["ISO3166-2"="${regionCode}"]["admin_level"="4"]->.region;
      nwr["amenity"="toilets"](area.region);
      out tags center meta;
    `.trim();
  }

  private async execute(url: string, query: string): Promise<OSMResponse> {
    const { data, status } = await this.http.post<string>(url, `data=${encodeURIComponent(query)}`, {
      validateStatus: () => true,
    });

    if (status !== 200) {
      throw new OverpassError(`HTTP ${status}: ${summarize(data)}`);
    }

    return this.parseResponse(data);
  }

  private parseResponse(body: string): OSMResponse {
    let parsed: OSMResponse;
    try {
      parsed = JSON.parse(body) as OSMResponse;
    } catch {
      // Ex.: kumi.systems devolve HTML com "runtime error" e status 200.
      throw new OverpassError(`resposta não é JSON: ${summarize(body)}`);
    }

    if (!Array.isArray(parsed.elements)) {
      throw new OverpassError('resposta sem "elements"');
    }

    if (parsed.remark && /error/i.test(parsed.remark)) {
      throw new OverpassError(`consulta incompleta: ${parsed.remark}`);
    }

    const base = parsed.osm3s?.timestamp_osm_base;
    if (!base) throw new OverpassError('resposta sem timestamp_osm_base');

    const ageHours = (Date.now() - new Date(base).getTime()) / 3_600_000;
    if (ageHours > ApplicationEnv.OverpassMaxStalenessHours) {
      throw new OverpassError(`dados desatualizados (${base}, ${Math.round(ageHours)}h atrás)`);
    }

    return parsed;
  }

  private toSnapshot(response: OSMResponse): ExternalRegionSnapshot {
    const bathrooms = response.elements
      .map((element) => OsmBathroomMapper.toDomain(element))
      .filter((bathroom): bathroom is Bathroom => bathroom !== null);

    return {
      bathrooms,
      dataTimestamp: new Date(response.osm3s!.timestamp_osm_base!),
    };
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function summarize(body: unknown): string {
  const text = typeof body === 'string' ? body : JSON.stringify(body ?? '');
  const withoutTags = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return withoutTags.slice(0, 200);
}
