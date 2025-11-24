import { Inject, Injectable } from '@nestjs/common';
import { IBathroomExternalSource } from 'src/domain/bathroom/contracts/bathroom-external-source.interface';
import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';

@Injectable()
export class GetBathroomsExternalUseCase {
  constructor(
    @Inject('IBathroomExternalSource')
    private readonly bathroomSource: IBathroomExternalSource,
  ) {}

  async execute(
    latitude: number,
    longitude: number,
    radiusInMeters: number,
  ): Promise<Bathroom[]> {
    return this.bathroomSource.searchToilets(
      latitude,
      longitude,
      radiusInMeters,
    );
  }
}
