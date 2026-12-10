import { Inject, Injectable } from '@nestjs/common';
import type { Bathroom } from '../../../domain/bathroom/entities/bathroom.entity';
import type { BathroomRepository } from '../../../domain/bathroom/repositories/bathroom.repository';
import { BATHROOM_DI } from '../di-tokens';

const MAX_RESULTS = 200;

@Injectable()
export class SearchBathroomsUseCase {
  constructor(@Inject(BATHROOM_DI.BathroomRepository) private readonly bathrooms: BathroomRepository) {}

  execute(latitude: number, longitude: number, radiusInMeters: number): Promise<Bathroom[]> {
    return this.bathrooms.searchNearby({ latitude, longitude, radiusInMeters, limit: MAX_RESULTS });
  }
}
