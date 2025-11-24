import { Bathroom } from '../entities/bathroom.entity';

export interface IBathroomExternalSource {
  searchToilets(
    latitude: number,
    longitude: number,
    radiusInMeters: number,
  ): Promise<Bathroom[]>;

  searchBrazilToilets(): Promise<Bathroom[]>;

  getToiletById(id: number): Promise<Bathroom | null>;
}
