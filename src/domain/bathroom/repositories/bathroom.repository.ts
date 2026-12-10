import type { Bathroom } from '../entities/bathroom.entity';
import type { BathroomSource } from '../enums/bathroom-source.enum';

export type NearbySearch = {
  latitude: number;
  longitude: number;
  radiusInMeters: number;
  limit: number;
};

export interface BathroomRepository {
  findById(id: string): Promise<Bathroom | null>;

  searchNearby(search: NearbySearch): Promise<Bathroom[]>;

  countActiveBySourceRegion(source: BathroomSource, region: string): Promise<number>;

  upsertFromSource(bathrooms: Bathroom[], region: string, seenAt: Date): Promise<void>;

  deactivateNotSeenSince(source: BathroomSource, region: string, seenBefore: Date): Promise<number>;
}
