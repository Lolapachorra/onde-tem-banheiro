import { Inject, Injectable } from '@nestjs/common';
import { IBathroomExternalSource } from 'src/domain/bathroom/contracts/bathroom-external-source.interface';
import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';
import { BathroomSource } from 'src/domain/bathroom/enums/bathroom-source.enum';

import { NotFoundError } from 'src/domain/helpers/exceptions';

@Injectable()
export class GetBathroomByIdUseCase {
  constructor(
    @Inject('IBathroomExternalSource')
    private readonly osmSource: IBathroomExternalSource,
  ) {}

  async execute(id: number, source: BathroomSource): Promise<Bathroom> {
    switch (source) {
      case BathroomSource.OSM:
        return this.fetchFromOsm(id);
      default:
        throw new NotFoundError('Fonte não implementada');
    }
  }

  private async fetchFromOsm(id: number): Promise<Bathroom> {
    const bathroom = await this.osmSource.getToiletById(id);

    if (!bathroom) {
      throw new NotFoundError('Banheiro não encontrado no OSM');
    }

    return bathroom;
  }
}
