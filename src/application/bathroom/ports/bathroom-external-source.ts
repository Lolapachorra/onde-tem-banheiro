import type { Bathroom } from '../../../domain/bathroom/entities/bathroom.entity';

export type ExternalRegionSnapshot = {
  bathrooms: Bathroom[];
  /** Data dos dados na fonte (no Overpass, `osm3s.timestamp_osm_base`). */
  dataTimestamp: Date;
};

/**
 * Fonte externa usada só pela importação. As leituras do app vão sempre para o
 * BathroomRepository.
 */
export interface BathroomExternalSource {
  fetchRegion(regionCode: string): Promise<ExternalRegionSnapshot>;
}
