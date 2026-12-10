import type {
  BathroomExternalSource,
  ExternalRegionSnapshot,
} from '../application/bathroom/ports/bathroom-external-source';
import { Bathroom, type BathroomProps } from '../domain/bathroom/entities/bathroom.entity';
import { BathroomSource } from '../domain/bathroom/enums/bathroom-source.enum';
import type { BathroomRepository, NearbySearch } from '../domain/bathroom/repositories/bathroom.repository';

let sequence = 0;

export const makeBathroom = (overrides: Partial<Omit<BathroomProps, 'id'>> = {}): Bathroom =>
  Bathroom.create({
    location: { lat: -23.5614, lng: -46.6559 },
    source: BathroomSource.OSM,
    sourceId: `node/${++sequence}`,
    ...overrides,
  });

export const makeBathrooms = (count: number): Bathroom[] => Array.from({ length: count }, () => makeBathroom());

type StoredBathroom = {
  bathroom: Bathroom;
  region: string | null;
  lastSeenAt: Date | null;
  deletedAt: Date | null;
};

export class InMemoryBathroomRepository implements BathroomRepository {
  readonly rows = new Map<string, StoredBathroom>();
  readonly searches: NearbySearch[] = [];

  seed(bathroom: Bathroom, region: string, lastSeenAt: Date): void {
    this.rows.set(this.key(bathroom), { bathroom, region, lastSeenAt, deletedAt: null });
  }

  active(region?: string): Bathroom[] {
    return [...this.rows.values()]
      .filter((row) => row.deletedAt === null && (region === undefined || row.region === region))
      .map((row) => row.bathroom);
  }

  findById(id: string) {
    const row = [...this.rows.values()].find((r) => r.bathroom.id === id && r.deletedAt === null);
    return Promise.resolve(row?.bathroom ?? null);
  }

  searchNearby(search: NearbySearch) {
    this.searches.push(search);
    return Promise.resolve(this.active().slice(0, search.limit));
  }

  countActiveBySourceRegion(source: BathroomSource, region: string) {
    return Promise.resolve(this.active(region).filter((b) => b.source === source).length);
  }

  upsertFromSource(bathrooms: Bathroom[], region: string, seenAt: Date) {
    for (const incoming of bathrooms) {
      const existing = this.rows.get(this.key(incoming));
      const bathroom = existing
        ? Bathroom.restore({ ...incoming.toJSON(), id: existing.bathroom.id } as BathroomProps)
        : incoming;
      this.rows.set(this.key(incoming), { bathroom, region, lastSeenAt: seenAt, deletedAt: null });
    }
    return Promise.resolve();
  }

  deactivateNotSeenSince(source: BathroomSource, region: string, seenBefore: Date) {
    let affected = 0;
    for (const row of this.rows.values()) {
      if (
        row.bathroom.source === source &&
        row.region === region &&
        row.deletedAt === null &&
        row.lastSeenAt !== null &&
        row.lastSeenAt < seenBefore
      ) {
        row.deletedAt = new Date();
        affected++;
      }
    }
    return Promise.resolve(affected);
  }

  private key(bathroom: Bathroom): string {
    return `${bathroom.source}:${bathroom.sourceId ?? bathroom.id}`;
  }
}

// --------------------------------------------------------- fake external source

/** Responde cada região com o que o teste configurou; regiões sem configuração falham. */
export class FakeBathroomExternalSource implements BathroomExternalSource {
  readonly responses = new Map<string, ExternalRegionSnapshot | Error>();
  readonly calls: string[] = [];

  respond(region: string, bathrooms: Bathroom[], dataTimestamp = new Date()): this {
    this.responses.set(region, { bathrooms, dataTimestamp });
    return this;
  }

  fail(region: string, error = new Error(`${region} indisponível`)): this {
    this.responses.set(region, error);
    return this;
  }

  fetchRegion(regionCode: string): Promise<ExternalRegionSnapshot> {
    this.calls.push(regionCode);
    const response = this.responses.get(regionCode) ?? new Error(`${regionCode} não configurada no teste`);
    return response instanceof Error ? Promise.reject(response) : Promise.resolve(response);
  }
}
