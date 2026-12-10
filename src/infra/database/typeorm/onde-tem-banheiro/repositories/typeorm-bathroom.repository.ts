import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { Bathroom } from '../../../../../domain/bathroom/entities/bathroom.entity';
import type { BathroomSource } from '../../../../../domain/bathroom/enums/bathroom-source.enum';
import type { BathroomRepository, NearbySearch } from '../../../../../domain/bathroom/repositories/bathroom.repository';
import { BathroomTypeormEntity } from '../entities/bathroom-typeorm.entity';

const UPSERT_CHUNK_SIZE = 500;

// Colunas que vêm da fonte e são sobrescritas a cada importação. Ficam de fora:
// id (precisa ser estável para o app), source/source_id (chave do conflito),
// created_at, e verified_at/contributed_by (dados nossos, não do OSM).
const SOURCE_OWNED_COLUMNS = [
  'location',
  'name',
  'address',
  'is_public',
  'is_accessible',
  'has_baby_changing',
  'requires_payment',
  'requires_key',
  'opening_hours',
  'gender',
  'level',
  'has_handwashing',
  'has_paper_supplied',
  'has_soap',
  'operator',
  'source_region',
  'last_seen_at',
  'updated_at',
  'deleted_at',
];

@Injectable()
export class TypeormBathroomRepository implements BathroomRepository {
  constructor(
    @InjectRepository(BathroomTypeormEntity)
    private readonly repository: Repository<BathroomTypeormEntity>,
  ) {}

  async findById(id: string): Promise<Bathroom | null> {
    const row = await this.repository.findOneBy({ id });
    return row ? toDomain(row) : null;
  }

  async searchNearby({ latitude, longitude, radiusInMeters, limit }: NearbySearch): Promise<Bathroom[]> {
    const origin = 'ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography';

    const rows = await this.repository
      .createQueryBuilder('b')
      .where(`ST_DWithin(b.location, ${origin}, :radius)`)
      .orderBy(`ST_Distance(b.location, ${origin})`, 'ASC')
      .limit(limit)
      .setParameters({ lng: longitude, lat: latitude, radius: radiusInMeters })
      .getMany();

    return rows.map(toDomain);
  }

  countActiveBySourceRegion(source: BathroomSource, region: string): Promise<number> {
    return this.repository.countBy({ source, sourceRegion: region });
  }

  async upsertFromSource(bathrooms: Bathroom[], region: string, seenAt: Date): Promise<void> {
    const rows = bathrooms.map((bathroom) => ({
      ...toRow(bathroom),
      sourceRegion: region,
      lastSeenAt: seenAt,
      deletedAt: null,
    }));

    await this.repository.manager.transaction(async (manager) => {
      for (let i = 0; i < rows.length; i += UPSERT_CHUNK_SIZE) {
        await manager
          .createQueryBuilder()
          .insert()
          .into(BathroomTypeormEntity)
          .values(rows.slice(i, i + UPSERT_CHUNK_SIZE))
          .orUpdate(SOURCE_OWNED_COLUMNS, ['source', 'source_id'])
          .updateEntity(false)
          .execute();
      }
    });
  }

  async deactivateNotSeenSince(source: BathroomSource, region: string, seenBefore: Date): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .softDelete()
      .where('source = :source', { source })
      .andWhere('source_region = :region', { region })
      .andWhere('last_seen_at < :seenBefore', { seenBefore })
      .execute();

    return result.affected ?? 0;
  }
}

const toDomain = (row: BathroomTypeormEntity): Bathroom => {
  const [lng, lat] = row.location.coordinates;

  return Bathroom.restore({
    id: row.id,
    location: { lat, lng },
    name: row.name ?? undefined,
    address: row.address ?? undefined,
    isPublic: row.isPublic ?? undefined,
    isAccessible: row.isAccessible ?? undefined,
    hasBabyChanging: row.hasBabyChanging ?? undefined,
    requiresPayment: row.requiresPayment ?? undefined,
    requiresKey: row.requiresKey ?? undefined,
    openingHours: row.openingHours ?? undefined,
    gender: row.gender ?? undefined,
    level: row.level ?? undefined,
    hasHandwashing: row.hasHandwashing ?? undefined,
    hasPaperSupplied: row.hasPaperSupplied ?? undefined,
    hasSoap: row.hasSoap ?? undefined,
    operator: row.operator ?? undefined,
    source: row.source,
    sourceId: row.sourceId ?? undefined,
    verifiedAt: row.verifiedAt ?? undefined,
    contributedBy: row.contributedBy ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
};

/** Colunas preenchidas a partir do domínio (as de data ficam com o banco). */
const toRow = (
  bathroom: Bathroom,
): Omit<BathroomTypeormEntity, 'createdAt' | 'updatedAt' | 'deletedAt' | 'sourceRegion' | 'lastSeenAt'> => ({
  id: bathroom.id,
  location: { type: 'Point', coordinates: [bathroom.location.lng, bathroom.location.lat] },
  name: bathroom.name ?? null,
  address: bathroom.address ?? null,
  isPublic: bathroom.isPublic ?? null,
  isAccessible: bathroom.isAccessible ?? null,
  hasBabyChanging: bathroom.hasBabyChanging ?? null,
  requiresPayment: bathroom.requiresPayment ?? null,
  requiresKey: bathroom.requiresKey ?? null,
  openingHours: bathroom.openingHours ?? null,
  gender: bathroom.gender ?? null,
  level: bathroom.level ?? null,
  hasHandwashing: bathroom.hasHandwashing ?? null,
  hasPaperSupplied: bathroom.hasPaperSupplied ?? null,
  hasSoap: bathroom.hasSoap ?? null,
  operator: bathroom.operator ?? null,
  source: bathroom.source,
  sourceId: bathroom.sourceId ?? null,
  verifiedAt: bathroom.verifiedAt ?? null,
  contributedBy: bathroom.contributedBy ?? null,
});
